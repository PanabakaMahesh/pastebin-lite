import { NextResponse } from 'next/server';
import { getPaste, updatePaste } from '../../../../lib/db';

export async function GET(request, { params }) {
  const { id } = params;
  const paste = await getPaste(id);

  // 1. Check if paste exists
  if (!paste) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }

  // 2. Check Time Expiry (TTL)
  let currentTime = Date.now();
  const testTimeHeader = request.headers.get('x-test-now-ms');
  
  // Logic for the "Deterministic Time for Testing" requirement
  if (process.env.TEST_MODE === '1' && testTimeHeader) {
    currentTime = parseInt(testTimeHeader);
  }

  if (paste.expires_at && currentTime > paste.expires_at) {
    return NextResponse.json({ error: 'Expired' }, { status: 404 });
  }

  // 3. Check View Limits
  if (paste.max_views) {
    if (paste.views_used >= paste.max_views) {
      return NextResponse.json({ error: 'View limit exceeded' }, { status: 404 });
    }
    
    // Increment view count
    paste.views_used += 1;
    await updatePaste(id, paste);
  }

  // 4. Return Data
  return NextResponse.json({
    content: paste.content,
    remaining_views: paste.max_views ? (paste.max_views - paste.views_used) : null,
    expires_at: paste.expires_at ? new Date(paste.expires_at).toISOString() : null
  });
}