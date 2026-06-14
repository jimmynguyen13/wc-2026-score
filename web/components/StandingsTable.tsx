import type { GroupTable } from '@/lib/db/standings';

const colStyle: React.CSSProperties = {
  padding: '0.6rem 0.75rem',
  textAlign: 'center',
  fontVariantNumeric: 'tabular-nums',
  fontSize: '0.85rem',
  color: 'var(--color-text-muted)',
};

const headStyle: React.CSSProperties = {
  padding: '0.5rem 0.75rem',
  textAlign: 'center',
  fontFamily: 'var(--font-display)',
  fontWeight: 700,
  fontSize: '0.65rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--color-text-subtle)',
};

function GroupTable({ group }: { group: GroupTable }) {
  return (
    <div
      style={{
        marginBottom: '2rem',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '10px',
        overflow: 'hidden',
      }}
    >
      {/* Group header */}
      <div
        style={{
          padding: '0.625rem 1rem',
          background: 'rgba(245,158,11,0.06)',
          borderBottom: '1px solid rgba(245,158,11,0.12)',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.75rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--color-brand)',
        }}
      >
        Group {group.groupName}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '480px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <th style={{ ...headStyle, textAlign: 'left', paddingLeft: '1rem', width: '28px' }}>#</th>
              <th style={{ ...headStyle, textAlign: 'left' }}>Team</th>
              <th style={headStyle}>MP</th>
              <th style={headStyle}>W</th>
              <th style={headStyle}>D</th>
              <th style={headStyle}>L</th>
              <th style={headStyle}>GF</th>
              <th style={headStyle}>GA</th>
              <th style={headStyle}>GD</th>
              <th
                style={{
                  ...headStyle,
                  color: 'var(--color-brand)',
                  paddingRight: '1rem',
                }}
              >
                PTS
              </th>
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row, i) => {
              const isQualifying = i < 2; // top 2 qualify (group stage)
              return (
                <tr
                  key={row.teamId}
                  className="standings-row"
                  style={{
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    borderLeft: isQualifying
                      ? '3px solid var(--color-brand)'
                      : '3px solid transparent',
                  }}
                >
                  <td
                    style={{
                      ...colStyle,
                      textAlign: 'left',
                      paddingLeft: '1rem',
                      color: 'var(--color-text-subtle)',
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                    }}
                  >
                    {i + 1}
                  </td>
                  <td
                    style={{
                      padding: '0.6rem 0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    {row.team.crestUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={row.team.crestUrl}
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
                      }}
                    >
                      {row.team.name}
                    </span>
                  </td>
                  <td style={colStyle}>{row.mp}</td>
                  <td style={colStyle}>{row.w}</td>
                  <td style={colStyle}>{row.d}</td>
                  <td style={colStyle}>{row.l}</td>
                  <td style={colStyle}>{row.gf}</td>
                  <td style={colStyle}>{row.ga}</td>
                  <td
                    style={{
                      ...colStyle,
                      color:
                        row.gd > 0
                          ? 'var(--color-live)'
                          : row.gd < 0
                          ? 'var(--color-error)'
                          : 'var(--color-text-muted)',
                    }}
                  >
                    {row.gd > 0 ? `+${row.gd}` : row.gd}
                  </td>
                  <td
                    style={{
                      ...colStyle,
                      fontFamily: 'var(--font-display)',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      color: 'var(--color-text)',
                      paddingRight: '1rem',
                    }}
                  >
                    {row.pts}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function StandingsTable({
  groups,
  updatedAt,
}: {
  groups: GroupTable[];
  updatedAt: Date | null;
}) {
  return (
    <div>
      {groups.map((g) => (
        <GroupTable key={g.groupName} group={g} />
      ))}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          justifyContent: 'flex-end',
          marginTop: '0.5rem',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            width: '10px',
            height: '3px',
            background: 'var(--color-brand)',
            borderRadius: '2px',
          }}
        />
        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-subtle)' }}>
          Qualifying positions
        </span>
      </div>
      {updatedAt && (
        <p
          style={{
            textAlign: 'right',
            fontSize: '0.7rem',
            color: 'var(--color-text-subtle)',
            marginTop: '0.25rem',
          }}
        >
          Updated {updatedAt.toLocaleString('en-GB')}
        </p>
      )}
    </div>
  );
}
