export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin, requirePermission } from '@/lib/auth';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';

// PATCH /api/admin/leads/[id] - Update status, notes, assignment, followUpDate
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin(request);
    if ('errorResponse' in authResult) return authResult.errorResponse;

    const { id } = await params;
    const body = await request.json();

    const allowedStatuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

    const updates: string[] = [];
    const values: any[] = [];

    if (body.status !== undefined) {
      if (!allowedStatuses.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid lead status' }, { status: 400 });
      }
      updates.push('status = ?');
      values.push(body.status);
    }

    if (body.assignedTo !== undefined) {
      updates.push('assignedTo = ?');
      values.push(body.assignedTo || null);
    }

    if (body.internalNotes !== undefined) {
      updates.push('internalNotes = ?');
      values.push(body.internalNotes || null);
    }

    if (body.followUpDate !== undefined) {
      updates.push('followUpDate = ?');
      values.push(body.followUpDate || null);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No fields provided to update' }, { status: 400 });
    }

    values.push(id);
    await pool.query(
      `UPDATE builder_leads SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`,
      values
    );

    const [updated] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM builder_leads WHERE id = ?',
      [id]
    );

    const updatedLead = updated[0];
    if (updatedLead?.crmInquiryId) {
      const crmUpdates: string[] = [];
      const crmValues: any[] = [];
      if (body.status !== undefined) {
        crmUpdates.push('status = ?');
        crmValues.push(body.status);
      }
      if (body.assignedTo !== undefined) {
        crmUpdates.push('assignedTo = ?');
        crmValues.push(body.assignedTo || null);
      }
      if (body.internalNotes !== undefined) {
        crmUpdates.push('internalNotes = ?');
        crmValues.push(body.internalNotes || null);
      }
      if (body.followUpDate !== undefined) {
        crmUpdates.push('followUpDate = ?');
        crmValues.push(body.followUpDate || null);
      }
      if (crmUpdates.length > 0) {
        crmValues.push(updatedLead.crmInquiryId);
        await pool.query(
          `UPDATE crm_inquiries SET ${crmUpdates.join(', ')}, updated_at = NOW() WHERE id = ?`,
          crmValues
        );
      }
    }

    return NextResponse.json({
      success: true,
      lead: updatedLead,
    });
  } catch (error: any) {
    console.error('[admin/leads/[id]] Error updating lead:', error);
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 });
  }
}

// DELETE /api/admin/leads/[id]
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
      return NextResponse.json({ error: 'Invalid lead ID' }, { status: 400 });
    }
    const leadId = Number(id);
    if (!Number.isSafeInteger(leadId) || leadId <= 0) {
      return NextResponse.json({ error: 'Invalid lead ID' }, { status: 400 });
    }

    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [existingRows] = await conn.query<RowDataPacket[]>(
      'SELECT id, crmInquiryId FROM builder_leads WHERE id = ? LIMIT 1 FOR UPDATE',
      [leadId]
    );

    if (existingRows.length === 0) {
      await conn.rollback();
      return NextResponse.json({ error: 'Builder lead not found' }, { status: 404 });
    }

    const rawCrmId = existingRows[0]?.crmInquiryId;
    const crmInquiryId =
      rawCrmId !== null && rawCrmId !== undefined && Number(rawCrmId) > 0
        ? Number(rawCrmId)
        : null;

    const [leadDeleteRes] = await conn.query<ResultSetHeader>(
      'DELETE FROM builder_leads WHERE id = ?',
      [leadId]
    );

    if (leadDeleteRes.affectedRows === 0) {
      await conn.rollback();
      return NextResponse.json({ error: 'Builder lead not found' }, { status: 404 });
    }

    let deletedCrmInquiryId: number | null = null;
    if (crmInquiryId !== null) {
      const [crmDeleteRes] = await conn.query<ResultSetHeader>(
        'DELETE FROM crm_inquiries WHERE id = ?',
        [crmInquiryId]
      );
      if (crmDeleteRes.affectedRows > 0) {
        deletedCrmInquiryId = crmInquiryId;
      }
    }

    await conn.commit();

    return NextResponse.json({
      success: true,
      deletedId: leadId,
      deletedCrmInquiryId,
      message: 'Builder lead deleted successfully',
    });
  } catch (error) {
    if (conn) {
      try {
        await conn.rollback();
      } catch {
        // ignore rollback error
      }
    }
    console.error('[admin/leads/[id]] Error deleting lead:', error);
    return NextResponse.json({ error: 'Failed to delete builder lead' }, { status: 500 });
  } finally {
    if (conn) conn.release();
  }
}
