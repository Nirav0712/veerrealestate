export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ensureSchema } from '@/lib/migrate';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';

// Rate limiting in-memory map keyed by ip:phone to prevent rapid duplicate bursts
const burstSubmissionTimestamps = new Map<string, number>();

function formatBuilderCrmMessage(fields: {
  companyName: string;
  projectLocation: string;
  projectStage: string;
  mainChallenge: string;
  otherInformation: string;
}): string {
  return [
    `Builder / Company: ${fields.companyName}`,
    `Project Location: ${fields.projectLocation}`,
    `Project Stage: ${fields.projectStage}`,
    `Main Challenge: ${fields.mainChallenge}`,
    `Other Information: ${fields.otherInformation || 'Not provided'}`,
  ].join('\n');
}

export async function POST(req: NextRequest) {
  try {
    await ensureSchema();

    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      'unknown';
    const userAgent = req.headers.get('user-agent')?.substring(0, 255) || 'unknown';

    const body = await req.json();
    const {
      fullName,
      phone,
      companyName,
      email,
      projectLocation,
      projectStage,
      mainChallenge,
      otherInformation,
      requirements,
      source = 'Veer Real Estate Website – Builder Consultation Form',
      consent = true,
      honeypot, // Spam honeypot field
    } = body;

    // 1. Honeypot check: Bots fill hidden inputs
    if (honeypot) {
      console.warn('[builder-leads] Honeypot triggered from IP:', ip);
      return NextResponse.json({ success: true, message: 'Consultation request received.' });
    }

    // 2. Server-side field & basic phone format validation (no OTP / verification service)
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return NextResponse.json(
        { error: 'Please enter a valid full name (minimum 2 characters).' },
        { status: 400 }
      );
    }

    const strippedPhone = String(phone || '').replace(/[\s\-()]/g, '');
    if (!/^\+?[0-9]{10,15}$/.test(strippedPhone)) {
      return NextResponse.json(
        { error: 'Please provide a valid WhatsApp / phone number (10-15 digits).' },
        { status: 400 }
      );
    }

    const cleanCompany = typeof companyName === 'string' ? companyName.trim() : '';
    if (!cleanCompany) {
      return NextResponse.json(
        { error: 'Please enter your builder or company name.' },
        { status: 400 }
      );
    }

    if (!projectLocation || typeof projectLocation !== 'string' || !projectLocation.trim()) {
      return NextResponse.json(
        { error: 'Please specify your project location.' },
        { status: 400 }
      );
    }

    if (!projectStage || typeof projectStage !== 'string' || !projectStage.trim()) {
      return NextResponse.json(
        { error: 'Please select your current project stage.' },
        { status: 400 }
      );
    }

    if (!mainChallenge || typeof mainChallenge !== 'string' || !mainChallenge.trim()) {
      return NextResponse.json(
        { error: 'Please select your main project challenge.' },
        { status: 400 }
      );
    }

    const cleanName = fullName.trim();
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanLocation = projectLocation.trim();
    const cleanStage = projectStage.trim();
    const cleanChallenge = mainChallenge.trim();
    const cleanOtherInfo = String(otherInformation ?? requirements ?? '')
      .trim()
      .slice(0, 5000);
    const cleanSource =
      typeof source === 'string' && source.trim()
        ? source.trim()
        : 'Veer Real Estate Website – Builder Consultation Form';

    // 3. Burst duplicate guard for identical ip + phone (10 seconds)
    const burstKey = `${ip}:${strippedPhone}`;
    const now = Date.now();
    const lastTime = burstSubmissionTimestamps.get(burstKey) || 0;
    if (now - lastTime < 10000) {
      return NextResponse.json(
        {
          error: 'Duplicate submission prevented. Please wait a few seconds before submitting again.',
          duplicate: true,
        },
        { status: 429 }
      );
    }

    const crmSubject = `Builder Consultation: ${cleanCompany} (${cleanLocation})`;
    const crmProjectName = `${cleanCompany} — ${cleanLocation}`;
    const crmMessage = formatBuilderCrmMessage({
      companyName: cleanCompany,
      projectLocation: cleanLocation,
      projectStage: cleanStage,
      mainChallenge: cleanChallenge,
      otherInformation: cleanOtherInfo,
    });

    // 4. Duplicate check within last 15 minutes in MySQL for the same phone number
    const [recent] = await pool.query<RowDataPacket[]>(
      `SELECT id, fullName, companyName, projectLocation, projectStage, mainChallenge,
              otherInformation, requirements, crmInquiryId
       FROM builder_leads
       WHERE phone = ? AND created_at >= NOW() - INTERVAL 15 MINUTE
       ORDER BY id DESC LIMIT 1`,
      [strippedPhone]
    );

    if (recent.length > 0) {
      const existing = recent[0];
      const existingOther = String(existing.otherInformation ?? existing.requirements ?? '').trim();
      const isExactDuplicate =
        String(existing.fullName || '').trim() === cleanName &&
        String(existing.companyName || '').trim() === cleanCompany &&
        String(existing.projectLocation || '').trim() === cleanLocation &&
        String(existing.projectStage || '').trim() === cleanStage &&
        String(existing.mainChallenge || '').trim() === cleanChallenge &&
        existingOther === cleanOtherInfo;

      if (isExactDuplicate) {
        burstSubmissionTimestamps.set(burstKey, now);
        return NextResponse.json(
          {
            error: 'This consultation request has already been submitted. Our team will reach out shortly.',
            duplicate: true,
          },
          { status: 409 }
        );
      }

      // Same phone with updated details within 15 mins -> update existing record & linked CRM inquiry
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();

        await conn.query(
          `UPDATE builder_leads SET
            fullName = ?, companyName = ?, email = ?, projectLocation = ?,
            projectStage = ?, mainChallenge = ?, otherInformation = ?, requirements = ?,
            source = ?, updated_at = NOW()
          WHERE id = ?`,
          [
            cleanName,
            cleanCompany,
            cleanEmail,
            cleanLocation,
            cleanStage,
            cleanChallenge,
            cleanOtherInfo || null,
            cleanOtherInfo || null,
            cleanSource,
            existing.id,
          ]
        );

        if (existing.crmInquiryId) {
          await conn.query(
            `UPDATE crm_inquiries SET
              name = ?, phone = ?, email = ?, subject = ?, message = ?,
              projectName = ?, source = ?, updated_at = NOW()
            WHERE id = ?`,
            [
              cleanName,
              strippedPhone,
              cleanEmail || null,
              crmSubject,
              crmMessage,
              crmProjectName,
              cleanSource,
              existing.crmInquiryId,
            ]
          );
        }

        await conn.commit();
        burstSubmissionTimestamps.set(burstKey, now);

        return NextResponse.json({
          success: true,
          message: 'Your consultation request has been updated. Our team will contact you shortly.',
          leadId: existing.id,
          crmInquiryId: existing.crmInquiryId || null,
        });
      } catch (txErr) {
        await conn.rollback();
        throw txErr;
      } finally {
        conn.release();
      }
    }

    // 5. Insert new inquiry into both crm_inquiries and builder_leads atomically
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [crmRes] = await conn.query<ResultSetHeader>(
        `INSERT INTO crm_inquiries (
          leadType, name, phone, email, subject, message,
          projectName, status, source, ipAddress, userAgent, marketingConsent
        ) VALUES ('builder', ?, ?, ?, ?, ?, ?, 'New', ?, ?, ?, 0)`,
        [
          cleanName,
          strippedPhone,
          cleanEmail || null,
          crmSubject,
          crmMessage,
          crmProjectName,
          cleanSource,
          ip,
          userAgent,
        ]
      );

      const crmInquiryId = crmRes.insertId;

      const [leadRes] = await conn.query<ResultSetHeader>(
        `INSERT INTO builder_leads (
          fullName, companyName, phone, email, projectLocation,
          projectStage, mainChallenge, otherInformation, requirements,
          source, crmInquiryId, status, consentGiven, ipAddress, userAgent
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?, ?)`,
        [
          cleanName,
          cleanCompany,
          strippedPhone,
          cleanEmail,
          cleanLocation,
          cleanStage,
          cleanChallenge,
          cleanOtherInfo || null,
          cleanOtherInfo || null,
          cleanSource,
          crmInquiryId,
          consent ? 1 : 0,
          ip,
          userAgent,
        ]
      );

      await conn.commit();
      burstSubmissionTimestamps.set(burstKey, now);

      return NextResponse.json(
        {
          success: true,
          message: 'Consultation request received successfully. Our expert team will connect with you.',
          leadId: leadRes.insertId,
          crmInquiryId,
        },
        { status: 201 }
      );
    } catch (txErr) {
      await conn.rollback();
      throw txErr;
    } finally {
      conn.release();
    }
  } catch (error: any) {
    console.error('[builder-leads] Error persisting lead:', error);
    return NextResponse.json(
      { error: 'Unable to save consultation request right now. Please try again.' },
      { status: 500 }
    );
  }
}
