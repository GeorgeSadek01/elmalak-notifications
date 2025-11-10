/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { Client } from '@notionhq/client';

const SECTORS_DB_ID = process.env.NOTION_SECTORS_DB_ID!;

// Simple in-memory cache
let cachedSectors: any[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export async function GET() {
  try {
    if (!process.env.NOTION_API_KEY || !SECTORS_DB_ID) {
      return NextResponse.json(
        { error: 'Notion API not configured', sectors: [] },
        { status: 200 }
      );
    }

    // Check cache
    const now = Date.now();
    if (cachedSectors && (now - cacheTimestamp < CACHE_DURATION)) {
      return NextResponse.json({ sectors: cachedSectors, cached: true });
    }

    const notion = new Client({
      auth: process.env.NOTION_API_KEY,
    });

    // Fetch all pages with pagination
    const allSectors: any[] = [];
    let hasMore = true;
    let startCursor: string | undefined = undefined;

    while (hasMore) {
      const response: any = await notion.databases.query({
        database_id: SECTORS_DB_ID,
        sorts: [
          {
            property: 'ORDER',
            direction: 'ascending',
          },
        ],
        start_cursor: startCursor,
        page_size: 100,
      });

      allSectors.push(...response.results);
      hasMore = response.has_more;
      startCursor = response.next_cursor;
    }

    const sectors = allSectors.map((page: any) => {
      const properties = page.properties;
      
      // Extract sector name - the title property is "الاسم"
      const nameProperty = properties['الاسم'] || properties['Name'] || properties['الإسم'];
      const name = nameProperty?.title?.[0]?.plain_text || 'غير معروف';

      return {
        id: page.id,
        name,
        topic: `sector_${page.id}`,
      };
    });

    // Update cache
    cachedSectors = sectors;
    cacheTimestamp = now;

    return NextResponse.json({ sectors, total: sectors.length });
  } catch (error) {
    console.error('Error fetching sectors:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات القطاعات', details: error instanceof Error ? error.message : String(error), sectors: [] },
      { status: 200 }
    );
  }
}
