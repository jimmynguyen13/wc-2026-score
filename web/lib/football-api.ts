const BASE_URL = 'https://api.football-data.org/v4';

function headers() {
  return { 'X-Auth-Token': process.env.FOOTBALL_DATA_API_KEY! };
}

async function apiFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE_URL}${path}`, { headers: headers() });
    if (!res.ok) {
      console.error(`[football-api] ${path} → ${res.status} ${res.statusText}`);
      return null;
    }
    return res.json() as Promise<T>;
  } catch (err) {
    console.error(`[football-api] ${path} fetch error:`, err);
    return null;
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ApiTeam {
  id: number;
  name: string;
  shortName: string;
  crest: string;
}

export interface ApiGoal {
  scorer: { id: number; name: string } | null;
  team: { id: number };
  minute: number;
  type: string; // "NORMAL" | "OWN" | "PENALTY"
}

export interface ApiMatch {
  id: number;
  utcDate: string;
  status: string;
  matchday: number | null;
  stage: string;
  group: string | null;
  homeTeam: ApiTeam;
  awayTeam: ApiTeam;
  score: {
    fullTime: { home: number | null; away: number | null };
    halfTime: { home: number | null; away: number | null };
  };
  minute?: number | null;
  venue?: string | null;
  goals?: ApiGoal[];
}

export interface ApiStandingRow {
  position: number;
  team: ApiTeam;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface ApiStandingGroup {
  stage: string;
  type: string;
  group: string;
  table: ApiStandingRow[];
}

// ─── Fetchers ─────────────────────────────────────────────────────────────────

export async function fetchFixtures(competitionId: string): Promise<ApiMatch[]> {
  const data = await apiFetch<{ matches: ApiMatch[] }>(
    `/competitions/${competitionId}/matches`
  );
  return data?.matches ?? [];
}

export async function fetchStandings(competitionId: string): Promise<ApiStandingGroup[]> {
  const data = await apiFetch<{ standings: ApiStandingGroup[] }>(
    `/competitions/${competitionId}/standings`
  );
  return data?.standings ?? [];
}

export async function fetchLiveMatches(competitionId: string): Promise<ApiMatch[]> {
  const data = await apiFetch<{ matches: ApiMatch[] }>(
    `/matches?status=IN_PLAY,PAUSED&competitions=${competitionId}`
  );
  return data?.matches ?? [];
}

export async function fetchMatch(matchId: number): Promise<ApiMatch | null> {
  const data = await apiFetch<ApiMatch>(`/matches/${matchId}`);
  return data;
}
