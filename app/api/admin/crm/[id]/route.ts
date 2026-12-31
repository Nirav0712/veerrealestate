export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin, requirePermission } from '@/lib/auth';
import type { ResultSetHeader } from 'mysql2';
import type { RowDataPacket } from 'mysql2';

// PATCH /api/admin/crm/[id] - Update inquiry status, notes, assignment, followUpDate
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin(request);
    if ('errorResponse' in authResult) return authResult.errorResponse;

    const { id } = await params;
    const inquiryId = parseInt(id);
    if (isNaN(inquiryId)) {
      return NextResponse.json({ error: 'Invalid inquiry ID' }, { status: 400 });
    }

    const body = await request.json();
    const { status, assignedTo, internalNotes, followUpDate } = body;

    const allowedStatuses = [
      'New',
      'Contacted',
      'Qualified',
      'Site Visit Scheduled',
      'Negotiation',
      'Converted',
      'Lost',
    ];

    if (status && !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Allowed: ${allowedStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    let updates: string[] = [];
    let values: any[] = [];

    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    if (assignedTo !== undefined) {
      updates.push('assignedTo = ?');
      values.push(assignedTo || null);
    }
    if (internalNotes !== undefined) {
      updates.push('internalNotes = ?');
      values.push(internalNotes || null);
    }
    if (followUpDate !== undefined) {
      updates.push('followUpDate = ?');
      values.push(followUpDate || null);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields provided to update' }, { status: 400 });
    }

    values.push(inquiryId);
    await pool.query(
      `UPDATE crm_inquiries SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM crm_inquiries WHERE id = ?',
      [inquiryId]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    // Keep linked builder_leads record in sync if this CRM row originated from builder consultation
    const leadUpdates: string[] = [];
    const leadValues: any[] = [];
    if (status !== undefined) {
      const builderAllowed = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
      const mappedStatus = builderAllowed.includes(status)
        ? status
        : status === 'Site Visit Scheduled' || status === 'Negotiation'
        ? 'Qualified'
        : 'Contacted';
      leadUpdates.push('status = ?');
      leadValues.push(mappedStatus);
    }
    if (assignedTo !== undefined) {
      leadUpdates.push('assignedTo = ?');
      leadValues.push(assignedTo || null);
    }
    if (internalNotes !== undefined) {
      leadUpdates.push('internalNotes = ?');
      leadValues.push(internalNotes || null);
    }
    if (followUpDate !== undefined) {
      leadUpdates.push('followUpDate = ?');
      leadValues.push(followUpDate || null);
    }
    if (leadUpdates.length > 0) {
      leadValues.push(inquiryId);
      await pool.query(
        `UPDATE builder_leads SET ${leadUpdates.join(', ')}, updated_at = NOW() WHERE crmInquiryId = ?`,
        leadValues
      );
    }

    return NextResponse.json({
      success: true,
      inquiry: rows[0],
      message: 'Inquiry updated successfully',
    });
  } catch (error: any) {
    console.error('[admin/crm/[id]] Error updating inquiry:', error);
    return NextResponse.json(
      { error: 'Failed to update CRM inquiry' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/crm/[id] - Remove inquiry
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let conn: Awaited<ReturnType<typeof pool.getConnection>> | null = null;
  try {
    const authResult = await requirePermission(request, 'crm', 'delete');
    if ('errorResponse' in authResult) return authResult.errorResponse;

    const { id } = await params;
    if (!/^\d+$/.test(String(id || ''))) {
      return NextResponse.json({ error: 'Invalid inquiry ID' }, { status: 400 });
    }
    const inquiryId = Number(id);
    if (!Number.isSafeInteger(inquiryId) || inquiryId <= 0) {
      return NextResponse.json({ error: 'Invalid inquiry ID' }, { status: 400 });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    await conn.query(
      'UPDATE builder_leads SET crmInquiryId = NULL WHERE crmInquiryId = ?',
      [inquiryId]
    );
    const [deleteRes] = await conn.query<ResultSetHeader>(
      'DELETE FROM crm_inquiries WHERE id = ?',
      [inquiryId]
    );

    if (deleteRes.affectedRows === 0) {
      await conn.rollback();
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    await conn.commit();

    return NextResponse.json({
      success: true,
      deletedId: inquiryId,
      message: 'Inquiry deleted successfully',
    });
  } catch (error) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {
        // ignore rollback error
      }
    }
    console.error('[admin/crm/[id]] Error deleting inquiry:', error);
    return NextResponse.json(
      { error: 'Failed to delete inquiry' },
      { status: 500 }
    );
  } finally {
    if (conn) conn.release();
  }
}
