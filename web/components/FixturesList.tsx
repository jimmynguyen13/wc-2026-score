'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { MatchWithTeams } from '@/lib/db/matches';

const STATUS_LABEL: Record<string, string> = {
  SCHEDULED: 'Soon',
  TIMED: 'Soon',
  IN_PLAY: 'Live',
  PAUSED: 'HT',
  FINISHED: 'FT',
  POSTPONED: 'PPD',
  CANCELLED: 'CAN',
};

function isToday(date: Date) {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function StatusBadge({ status, minute }: { status: string; minute: number | null }) {
  const isLive = status === 'IN_PLAY' || status === 'PAUSED';
  const isFinished = status === 'FINISHED';

  const label = isLive && minute ? `${minute}'` : STATUS_LABEL[status] ?? status;

  return (
    <span
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: '0.65rem',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        padding: '2px 6px',
        borderRadius: '4px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        background: isLive
          ? 'rgba(34,197,94,0.15)'
          : isFinished
          ? 'rgba(148,163,184,0.1)'
          : 'rgba(245,158,11,0.12)',
        color: isLive
          ? 'var(--color-live)'
          : isFinished
          ? 'var(--color-text-muted)'
          : 'var(--color-brand)',
        border: isLive ? '1px solid rgba(34,197,94,0.25)' : '1px solid transparent',
      }}
    >
      {isLive && <span className="live-dot" style={{ width: '5px', height: '5px' }} />}
      {label}
    </span>
  );
}

function MatchRow({ match }: { match: MatchWithTeams }) {
  const kickOff = new Date(match.kickOff);
  const hasScore = match.homeScore !== null && match.awayScore !== null;
  const isLive = match.status === 'IN_PLAY' || match.status === 'PAUSED';

  return (
    <Link
      href={`/matches/${match.id}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '0.75rem 1rem',
        textDecoration: 'none',
        transition: 'background 150ms',
        cursor: 'pointer',
        gap: '0.75rem',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
      onMouseEnter={(e) =>
        ((e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)')
      }
      onMouseLeave={(e) =>
        ((e.currentTarget as HTMLElement).style.background = 'transparent')
      }
    >
      {/* Home team */}
      <div
        style={{
          flex: 1,
          textAlign: 'right',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '0.5rem',
          minWidth: 0,
        }}
      >
        {match.homeTeam.crestUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={match.homeTeam.crestUrl}
            alt=""
            width={20}
            height={20}
            style={{ objectFit: 'contain', flexShrink: 0 }}
          />
        )}
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '0.9rem',
            color: 'var(--color-text)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {match.homeTeam.shortName}
        </span>
      </div>

      {/* Score / time + status */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minWidth: '90px',
          gap: '3px',
          flexShrink: 0,
        }}
      >
        {hasScore ? (
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '1.15rem',
              color: isLive ? 'var(--color-live)' : 'var(--color-text)',
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '0.04em',
            }}
          >
            {match.homeScore} – {match.awayScore}
          </span>
        ) : (
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.95rem',
              color: 'var(--color-text-muted)',
              letterSpacing: '0.04em',
            }}
          >
            {kickOff.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
        <StatusBadge status={match.status} minute={match.minute} />
      </div>

      {/* Away team */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          minWidth: 0,
        }}
      >
        {match.awayTeam.crestUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={match.awayTeam.crestUrl}
            alt=""
            width={20}
            height={20}
            style={{ objectFit: 'contain', flexShrink: 0 }}
          />
        )}
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            fontSize: '0.9rem',
            color: 'var(--color-text)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {match.awayTeam.shortName}
        </span>
      </div>

      {/* Date (desktop) */}
      <span
        style={{
          fontSize: '0.7rem',
          color: 'var(--color-text-subtle)',
          flexShrink: 0,
          minWidth: '52px',
          textAlign: 'right',
          display: 'none',
          fontFamily: 'var(--font-display)',
        }}
        className="sm:block"
      >
        {kickOff.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
      </span>
    </Link>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div
      style={{
        padding: '0.625rem 1rem 0.375rem',
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        fontSize: '0.7rem',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--color-text-subtle)',
        background: 'rgba(255,255,255,0.02)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      {label}
    </div>
  );
}

function GroupPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 600,
        fontSize: '0.78rem',
        letterSpacing: '0.04em',
        padding: '0.3rem 0.75rem',
        borderRadius: '20px',
        border: active
          ? '1px solid var(--color-brand)'
          : '1px solid rgba(255,255,255,0.1)',
        background: active ? 'rgba(245,158,11,0.12)' : 'transparent',
        color: active ? 'var(--color-brand)' : 'var(--color-text-muted)',
        cursor: 'pointer',
        transition: 'all 150ms',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </button>
  );
}

export default function FixturesList({
  matches,
  updatedAt,
}: {
  matches: MatchWithTeams[];
  updatedAt: Date | null;
}) {
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const groups = [
    'all',
    ...Array.from(new Set(matches.map((m) => m.groupName).filter((g): g is string => g !== null))).sort(),
  ];

  const todayMatches = matches.filter((m) => isToday(new Date(m.kickOff)));

  const filteredMatches =
    groupFilter === 'all'
      ? matches
      : matches.filter((m) => m.groupName === groupFilter);

  const sections = new Map<string, MatchWithTeams[]>();
  for (const m of filteredMatches) {
    const key = m.groupName ? `Group ${m.groupName}` : m.stage;
    sections.set(key, [...(sections.get(key) ?? []), m]);
  }

  const cardStyle: React.CSSProperties = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '10px',
    overflow: 'hidden',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Today's matches */}
      {todayMatches.length > 0 && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '0.625rem',
            }}
          >
            <span className="live-dot" />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.7rem',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--color-live)',
              }}
            >
              Today&apos;s Matches
            </span>
          </div>
          <div
            style={{
              ...cardStyle,
              border: '1px solid rgba(34,197,94,0.2)',
              background: 'rgba(34,197,94,0.04)',
            }}
          >
            {todayMatches.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </div>
        </div>
      )}

      {/* Group filter pills */}
      {groups.length > 1 && (
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          {groups.map((g) => (
            <GroupPill
              key={g}
              label={g === 'all' ? 'All' : `Group ${g}`}
              active={groupFilter === g}
              onClick={() => setGroupFilter(g)}
            />
          ))}
        </div>
      )}

      {/* Fixtures by section */}
      {Array.from(sections.entries()).map(([section, sectionMatches]) => (
        <div key={section}>
          <div style={cardStyle}>
            <SectionHeader label={section} />
            {sectionMatches.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </div>
        </div>
      ))}

      {filteredMatches.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '3rem 0' }}>
          No matches found.
        </p>
      )}

      {updatedAt && (
        <p
          style={{
            textAlign: 'center',
            fontSize: '0.7rem',
            color: 'var(--color-text-subtle)',
            paddingTop: '0.5rem',
          }}
        >
          Updated {updatedAt.toLocaleString('en-GB')}
        </p>
      )}
    </div>
  );
}
