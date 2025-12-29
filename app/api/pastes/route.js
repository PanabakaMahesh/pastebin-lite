import { nanoid } from 'nanoid';
import { NextResponse } from 'next/server';
import { createPaste } from '../../../lib/db';

export async function POST(request) {
  try {
    const body = await request.json();
    const { content, ttl_seconds, max_views } = body;

    // Validation
    if (!content || typeof content !== 'string' || content.trim() === '') {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }

    const id = nanoid(8); // Generate a random ID like 'x8Hsk9s'
    const now = Date.now();

    // Prepare data to save
    const pasteData = {
      content,
      created_at: now,
      max_views: max_views ? parseInt(max_views) : null,
      views_used: 0,
      ttl_seconds: ttl_seconds ? parseInt(ttl_seconds) : null,
      // If TTL exists, calculate exactly when it dies
      expires_at: ttl_seconds ? now + (ttl_seconds * 1000) : null,
    };

    await createPaste(id, pasteData);

    // Get the base URL (handles local and production automatically)
    const host = request.headers.get('host');
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';

    return NextResponse.json({
      id,
      url: `${protocol}://${host}/p/${id}`
    }, { status: 201 });

  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}