import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getMatch } from '@/lib/db/matches';
import LiveMatchDetail from './LiveMatchDetail';

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const match = await getMatch(Number(id));

  if (!match) notFound();

  const kickOff = new Date(match.kickOff);
  const isLive = match.status === 'IN_PLAY' || match.status === 'PAUSED';
  const isFinished = match.status === 'FINISHED';
  const hasScore = match.homeScore !== null && match.awayScore !== null;

  const surface: React.CSSProperties = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '12px',
    overflow: 'hidden',
  };

  return (
    <main style={{ maxWidth: '680px', margin: '0 auto', padding: '2rem 1.25rem' }}>
      {/* Breadcrumb */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.78rem',
          color: 'var(--color-text-subtle)',
          marginBottom: '1.5rem',
          fontFamily: 'var(--font-display)',
          fontWeight: 600,
        }}
      >
        <Link
          href="/fixtures"
          style={{ color: 'var(--color-accent)', textDecoration: 'none' }}
        >
          Fixtures
        </Link>
        <span>/</span>
        <span style={{ color: 'var(--color-text-muted)' }}>
          {match.homeTeam.shortName} vs {match.awayTeam.shortName}
        </span>
      </nav>

      {/* Score card */}
      <div
        style={{
          ...surface,
          border: isLive ? '1px solid rgba(34,197,94,0.3)' : surface.border,
          padding: '1.75rem 1.5rem',
          marginBottom: '1rem',
        }}
      >
        {/* Meta */}
        <div
          style={{
            textAlign: 'center',
            fontSize: '0.72rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-text-subtle)',
            marginBottom: '1.5rem',
          }}
        >
          {match.groupName ? `Group ${match.groupName}` : match.stage}
          {' · '}
          {kickOff.toLocaleDateString('en-GB', {
            weekday: 'short',
            day: 'numeric',
            month: 'long',
          })}
          {match.venue ? ` · ${match.venue}` : ''}
        </div>

        {/* Teams + Score */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          {/* Home */}
          <div style={{ textAlign: 'right' }}>
            {match.homeTeam.crestUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={match.homeTeam.crestUrl}
                alt={match.homeTeam.name}
                width={52}
                height={52}
                style={{ objectFit: 'contain', marginBottom: '0.5rem', marginLeft: 'auto' }}
              />
            )}
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1rem',
                color: 'var(--color-text)',
              }}
            >
              {match.homeTeam.name}
            </p>
          </div>

          {/* Score / Time */}
          <div style={{ textAlign: 'center' }}>
            {hasScore ? (
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 900,
                  fontSize: '2.5rem',
                  color: isLive ? 'var(--color-live)' : 'var(--color-text)',
                  fontVariantNumeric: 'tabular-nums',
                  letterSpacing: '0.04em',
                  lineHeight: 1,
                }}
              >
                {match.homeScore} – {match.awayScore}
              </div>
            ) : (
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.5rem',
                  color: 'var(--color-brand)',
                  letterSpacing: '0.04em',
                }}
              >
                {kickOff.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
            <div style={{ marginTop: '0.5rem' }}>
              {isLive && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    color: 'var(--color-live)',
                    background: 'rgba(34,197,94,0.1)',
                    border: '1px solid rgba(34,197,94,0.25)',
                    borderRadius: '20px',
                    padding: '2px 8px',
                  }}
                >
                  <span className="live-dot" style={{ width: '5px', height: '5px' }} />
                  {match.minute ? `${match.minute}'` : 'LIVE'}
                </span>
              )}
              {isFinished && (
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.7rem',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--color-text-subtle)',
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: '20px',
                    padding: '2px 8px',
                  }}
                >
                  Full Time
                </span>
              )}
            </div>
          </div>

          {/* Away */}
          <div style={{ textAlign: 'left' }}>
            {match.awayTeam.crestUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={match.awayTeam.crestUrl}
                alt={match.awayTeam.name}
                width={52}
                height={52}
                style={{ objectFit: 'contain', marginBottom: '0.5rem' }}
              />
            )}
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '1rem',
                color: 'var(--color-text)',
              }}
            >
              {match.awayTeam.name}
            </p>
          </div>
        </div>
      </div>

      {/* Live auto-refresh notice */}
      {isLive && <LiveMatchDetail matchId={match.id} />}

      {/* Goal timeline */}
      {match.goals.length > 0 && (
        <div style={{ ...surface, padding: '1rem', marginBottom: '1rem' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--color-text-subtle)',
              marginBottom: '0.75rem',
            }}
          >
            Goals
          </h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {match.goals.map((goal) => {
              const isHome = goal.teamId === match.homeTeam.id;
              return (
                <li
                  key={goal.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    justifyContent: isHome ? 'flex-start' : 'flex-end',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      color: 'var(--color-brand)',
                      minWidth: '32px',
                      textAlign: 'center',
                    }}
                  >
                    {goal.minute}&apos;
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      color: 'var(--color-text)',
                    }}
                  >
                    {goal.scorerName ?? 'Unknown'}
                    {goal.ownGoal && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginLeft: '4px' }}>
                        (OG)
                      </span>
                    )}
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: 'var(--color-text-subtle)',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    {goal.team.shortName}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Related news stub */}
      <div style={{ ...surface, padding: '1rem' }}>
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.7rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-text-subtle)',
            marginBottom: '0.5rem',
          }}
        >
          Related News
        </h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          News about {match.homeTeam.name} and {match.awayTeam.name} will appear here.
        </p>
      </div>
    </main>
  );
}
