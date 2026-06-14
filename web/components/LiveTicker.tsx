'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface LiveMatch {
  id: number;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  minute: number | null;
  status: string;
}

export default function LiveTicker() {
  const [liveMatches, setLiveMatches] = useState<LiveMatch[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchLive() {
      try {
        const res = await fetch('/api/live-scores');
        if (!res.ok || cancelled) return;
        setLiveMatches(await res.json());
      } catch {
        // silent — ticker must never crash the page
      }
    }

    fetchLive();
    const id = setInterval(fetchLive, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  if (liveMatches.length === 0) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #14532d 0%, #166534 100%)',
        borderBottom: '1px solid rgba(34,197,94,0.2)',
        padding: '0.375rem 0',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
      }}
      role="marquee"
      aria-label="Live scores"
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '0 1.25rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem',
        }}
      >
        {/* Live badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexShrink: 0,
          }}
        >
          <span className="live-dot" />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.1em',
              color: 'var(--color-live)',
              textTransform: 'uppercase',
            }}
          >
            Live
          </span>
        </div>

        {/* Match pills */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {liveMatches.map((m) => (
            <Link
              key={m.id}
              href={`/matches/${m.id}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                background: 'rgba(0,0,0,0.25)',
                border: '1px solid rgba(34,197,94,0.25)',
                borderRadius: '6px',
                padding: '0.25rem 0.625rem',
                textDecoration: 'none',
                transition: 'background 150ms',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  color: '#f0fdf4',
                }}
              >
                {m.homeTeam}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '0.04em',
                }}
              >
                {m.homeScore ?? 0} – {m.awayScore ?? 0}
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  color: '#f0fdf4',
                }}
              >
                {m.awayTeam}
              </span>
              {m.minute && (
                <span
                  style={{
                    fontSize: '0.7rem',
                    color: 'var(--color-live)',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                  }}
                >
                  {m.minute}&apos;
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
