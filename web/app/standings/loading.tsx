export default function Loading() {
  return (
    <main style={{ maxWidth: '760px', margin: '0 auto', padding: '2rem 1.25rem' }}>
      <div
        style={{
          width: '200px',
          height: '32px',
          borderRadius: '6px',
          background: 'rgba(255,255,255,0.06)',
          marginBottom: '1.5rem',
          animation: 'pulse 1.5s ease-in-out infinite',
        }}
      />
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          style={{
            marginBottom: '2rem',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '36px',
              background: 'rgba(245,158,11,0.06)',
              borderBottom: '1px solid rgba(245,158,11,0.12)',
            }}
          />
          {[...Array(4)].map((_, j) => (
            <div
              key={j}
              style={{
                height: '44px',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                background: 'rgba(255,255,255,0.01)',
                animation: 'pulse 1.5s ease-in-out infinite',
              }}
            />
          ))}
        </div>
      ))}
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.45} }`}</style>
    </main>
  );
}
