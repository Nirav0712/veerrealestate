export const runtime = 'nodejs';

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import type { RowDataPacket } from 'mysql2';

// GET /api/admin/crm - Protected: List and filter CRM inquiries
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if ('errorResponse' in authResult) return authResult.errorResponse;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status') || 'all';
    const leadType = searchParams.get('leadType') || 'all';
    const includeArchived = searchParams.get('archived') === 'true';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(5, parseInt(searchParams.get('limit') || '25')));
    const offset = (page - 1) * limit;

    let whereClauses: string[] = [];
    let params: any[] = [];

    if (!includeArchived) {
      whereClauses.push('(is_archived = 0 OR is_archived IS NULL)');
    }

    if (status && status !== 'all') {
      whereClauses.push('status = ?');
      params.push(status);
    }

    if (leadType && leadType !== 'all') {
      whereClauses.push('leadType = ?');
      params.push(leadType);
    }

    if (search) {
      whereClauses.push('(name LIKE ? OR phone LIKE ? OR email LIKE ? OR propertyTitle LIKE ? OR projectName LIKE ? OR message LIKE ?)');
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern, pattern, pattern, pattern);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Count total matching
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM crm_inquiries ${whereSql}`,
      params
    );
    const total = countRows[0]?.total || 0;

    // Fetch paginated inquiries
    const [inquiries] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM crm_inquiries ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // Aggregate summary metrics across all inquiries
    const [metricsRows] = await pool.query<RowDataPacket[]>(`
      SELECT
        COUNT(*) as totalCount,
        SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) as newCount,
        SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) as contactedCount,
        SUM(CASE WHEN status = 'Qualified' THEN 1 ELSE 0 END) as qualifiedCount,
        SUM(CASE WHEN status = 'Site Visit Scheduled' THEN 1 ELSE 0 END) as siteVisitCount,
        SUM(CASE WHEN status = 'Negotiation' THEN 1 ELSE 0 END) as negotiationCount,
        SUM(CASE WHEN status = 'Lost' THEN 1 ELSE 0 END) as lostCount,
        SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) as convertedCount,
        SUM(CASE WHEN leadType = 'property' THEN 1 ELSE 0 END) as propertyInquiriesCount,
        SUM(CASE WHEN leadType = 'project' THEN 1 ELSE 0 END) as projectInquiriesCount,
        SUM(CASE WHEN leadType = 'contact' THEN 1 ELSE 0 END) as contactInquiriesCount,
        SUM(CASE WHEN leadType = 'builder' THEN 1 ELSE 0 END) as builderInquiriesCount
      FROM crm_inquiries
      WHERE (is_archived = 0 OR is_archived IS NULL)
    `);

    const rawMetrics = metricsRows[0] || {};
    const metrics = {
      ...rawMetrics,
      total: Number(rawMetrics.totalCount || 0),
      byStatus: {
        New: Number(rawMetrics.newCount || 0),
        Contacted: Number(rawMetrics.contactedCount || 0),
        Qualified: Number(rawMetrics.qualifiedCount || 0),
        'Site Visit Scheduled': Number(rawMetrics.siteVisitCount || 0),
        Negotiation: Number(rawMetrics.negotiationCount || 0),
        Converted: Number(rawMetrics.convertedCount || 0),
        Lost: Number(rawMetrics.lostCount || 0),
      },
      byLeadType: {
        property: Number(rawMetrics.propertyInquiriesCount || 0),
        project: Number(rawMetrics.projectInquiriesCount || 0),
        contact: Number(rawMetrics.contactInquiriesCount || 0),
        builder: Number(rawMetrics.builderInquiriesCount || 0),
      },
    };

    return NextResponse.json({
      inquiries,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      metrics,
    });
  } catch (error: any) {
    console.error('[admin/crm] Error fetching CRM inquiries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch CRM inquiries' },
      { status: 500 }
    );
  }
}
