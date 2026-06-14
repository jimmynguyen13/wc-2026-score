import { NextRequest } from 'next/server';
import { runFullSync } from '@/lib/sync';

async function handleSync(request: NextRequest): Promise<Response> {
  // Accept either Vercel cron auth or manual SYNC_SECRET
  const authHeader = request.headers.get('authorization');
  const vercelCron = authHeader === `Bearer ${process.env.CRON_SECRET}`;
  const manualSecret = request.headers.get('x-sync-secret') === process.env.SYNC_SECRET;

  if (!vercelCron && !manualSecret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await runFullSync();
    return Response.json({ ok: true, timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[api/sync] sync failed:', err);
    return Response.json({ error: 'Sync failed' }, { status: 500 });
  }
}

// Vercel Cron calls via GET
export async function GET(request: NextRequest) {
  return handleSync(request);
}

// Manual trigger via POST
export async function POST(request: NextRequest) {
  return handleSync(request);
}
