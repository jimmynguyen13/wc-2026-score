import { getFixtures } from '@/lib/db/matches';
import FixturesList from '@/components/FixturesList';

export const metadata = { title: 'Fixtures' };

export default async function FixturesPage() {
  const matches = await getFixtures();
  const updatedAt = matches.length > 0 ? matches[0].updatedAt : null;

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
        Fixtures
      </h1>

      {matches.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '5rem 1rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No fixtures yet</p>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-subtle)' }}>
            Check back once the draw is complete.
          </p>
        </div>
      ) : (
        <FixturesList matches={matches} updatedAt={updatedAt} />
      )}
    </main>
  );
}
