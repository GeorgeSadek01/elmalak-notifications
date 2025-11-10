/**
 * Format a Notion page ID (32 chars without hyphens) to UUID format (8-4-4-4-12)
 * Example: 270447358593800fadc1f4df17741d7b -> 27044735-8593-800f-adc1-f4df17741d7b
 */
export function formatUUID(id: string): string {
  // Remove any existing hyphens first
  const clean = id.replace(/-/g, '');
  
  // Ensure it's exactly 32 characters
  if (clean.length !== 32) {
    return id; // Return original if not valid length
  }
  
  // Format as 8-4-4-4-12
  return `${clean.slice(0, 8)}-${clean.slice(8, 12)}-${clean.slice(12, 16)}-${clean.slice(16, 20)}-${clean.slice(20, 32)}`;
}
