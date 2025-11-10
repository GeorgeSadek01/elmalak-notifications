/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { Client } from '@notionhq/client';

const SERVANTS_DB_ID = process.env.NOTION_SERVANTS_DB_ID!;

// Simple in-memory cache
let cachedServants: any[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function GET() {
  try {
    if (!process.env.NOTION_API_KEY || !SERVANTS_DB_ID) {
      return NextResponse.json(
        { error: 'Notion API not configured', servants: [] },
        { status: 200 }
      );
    }

    // Check cache
    const now = Date.now();
    if (cachedServants && (now - cacheTimestamp < CACHE_DURATION)) {
      return NextResponse.json({ servants: cachedServants, cached: true });
    }

    const notion = new Client({
      auth: process.env.NOTION_API_KEY,
    });

    // Fetch all pages with pagination
    const allServants: any[] = [];
    let hasMore = true;
    let startCursor: string | undefined = undefined;

    while (hasMore) {
      const response: any = await notion.databases.query({
        database_id: SERVANTS_DB_ID,
        sorts: [
          {
            property: 'الاسم',
            direction: 'ascending',
          },
        ],
        start_cursor: startCursor,
        page_size: 100,
      });

      allServants.push(...response.results);
      hasMore = response.has_more;
      startCursor = response.next_cursor;
    }

    const servants = allServants.map((page: any) => {
      const properties = page.properties;
      
      // Extract name from title property - the title property is "الاسم"
      const nameProperty = properties['الاسم'] || properties['Name'] || properties['الإسم'];
      const name = nameProperty?.title?.[0]?.plain_text || 'غير معروف';

      return {
        id: page.id,
        name,
        topic: `servant_${page.id}`,
      };
    });

    // Update cache
    cachedServants = servants;
    cacheTimestamp = now;

    return NextResponse.json({ servants, total: servants.length });
  } catch (error) {
    console.error('Error fetching servants:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات الخدام', details: error instanceof Error ? error.message : String(error), servants: [] },
      { status: 200 }
    );
  }
}
