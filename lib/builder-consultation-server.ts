import pool from './db';
import type { RowDataPacket } from 'mysql2';
import {
  DEFAULT_BUILDER_CONSULTATION_CONTENT,
  mergeBuilderConsultationContent,
  type BuilderConsultationContent,
} from './builder-consultation';

export async function getBuilderConsultationContentServer(): Promise<BuilderConsultationContent> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT contentData FROM website_content WHERE sectionKey = 'page_builder_consultation' LIMIT 1"
    );

    if (rows.length > 0 && rows[0].contentData) {
      const parsed =
        typeof rows[0].contentData === 'string'
          ? JSON.parse(rows[0].contentData)
          : rows[0].contentData;

      return mergeBuilderConsultationContent(parsed);
    }
  } catch (err) {
    console.error('[builder-consultation-server] Error loading content from DB:', err);
  }

  return mergeBuilderConsultationContent(DEFAULT_BUILDER_CONSULTATION_CONTENT);
}
