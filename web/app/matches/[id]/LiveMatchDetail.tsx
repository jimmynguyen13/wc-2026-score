'use client';

import { useEffect } from 'react';

export default function LiveMatchDetail({ matchId }: { matchId: number }) {
  useEffect(() => {
    const interval = setInterval(() => {
      // Reload the page to get fresh server-rendered data for live matches
      window.location.reload();
    }, 60_000);

    return () => clearInterval(interval);
  }, [matchId]);

  return (
    <div className="text-center text-xs text-green-600 mb-4">
      Auto-refreshing every 60 seconds
    </div>
  );
}
