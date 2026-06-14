import { getGroupStandings } from '@/lib/db/standings';
import StandingsTable from '@/components/StandingsTable';

export const metadata = { title: 'Standings' };

export default async function StandingsPage() {
  const groups = await getGroupStandings();
  const updatedAt = groups[0]?.rows[0]?.updatedAt ?? null;

  return (
    <main style={{ maxWidth: '760px', margin: '0 auto', padding: '2rem 1.25rem' }}>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '2rem',
          letterSpacing: '0.02em',
          marginBottom: '1.5rem',
          color: 'var(--color-text)',
        }}
      >
        Group Standings
      </h1>

      {groups.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '5rem 1rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            Standings not yet available
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-subtle)' }}>
            Updated after each match.
          </p>
        </div>
      ) : (
        <StandingsTable groups={groups} updatedAt={updatedAt} />
      )}
    </main>
  );
}
