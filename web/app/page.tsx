import Link from 'next/link';

export default function Home() {
  return (
    <main
      style={{
        maxWidth: '760px',
        margin: '0 auto',
        padding: '4rem 1.25rem 2rem',
        textAlign: 'center',
      }}
    >
      {/* Tournament badge */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(245,158,11,0.1)',
          border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: '20px',
          padding: '4px 14px',
          marginBottom: '1.5rem',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.72rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--color-brand)',
          }}
        >
          FIFA World Cup 2026
        </span>
      </div>

      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 900,
          fontSize: 'clamp(2.5rem, 8vw, 4rem)',
          letterSpacing: '0.02em',
          lineHeight: 1.05,
          marginBottom: '1rem',
          color: 'var(--color-text)',
        }}
      >
        The World Cup<br />
        <span style={{ color: 'var(--color-brand)' }}>Starts June 2026</span>
      </h1>

      <p
        style={{
          fontSize: '1rem',
          color: 'var(--color-text-muted)',
          lineHeight: 1.6,
          maxWidth: '480px',
          margin: '0 auto 2.5rem',
        }}
      >
        Live scores, fixtures and group standings for all 48 nations competing
        across the USA, Canada &amp; Mexico.
      </p>

      <div
        style={{
          display: 'flex',
          gap: '0.75rem',
          justifyContent: 'center',
          flexWrap: 'wrap',
        }}
      >
        <Link
          href="/fixtures"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.9rem',
            letterSpacing: '0.04em',
            padding: '0.75rem 1.75rem',
            borderRadius: '8px',
            background: 'var(--color-brand)',
            color: '#0F172A',
            textDecoration: 'none',
          }}
        >
          View Fixtures
        </Link>
        <Link
          href="/standings"
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.9rem',
            letterSpacing: '0.04em',
            padding: '0.75rem 1.75rem',
            borderRadius: '8px',
            background: 'transparent',
            color: 'var(--color-text-muted)',
            border: '1px solid rgba(255,255,255,0.12)',
            textDecoration: 'none',
          }}
        >
          Group Standings
        </Link>
      </div>
    </main>
  );
}
