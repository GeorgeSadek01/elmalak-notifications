import { Client } from '@notionhq/client';

export const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

export const SERVANTS_DB_ID = process.env.NOTION_SERVANTS_DB_ID!;
export const SECTORS_DB_ID = process.env.NOTION_SECTORS_DB_ID!;
