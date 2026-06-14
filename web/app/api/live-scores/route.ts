import { getLiveMatches } from '@/lib/db/matches';

export async function GET() {
  const liveMatches = await getLiveMatches();

  const payload = liveMatches.map((m) => ({
    id: m.id,
    homeTeam: m.homeTeam.shortName,
    awayTeam: m.awayTeam.shortName,
    homeScore: m.homeScore,
    awayScore: m.awayScore,
    minute: m.minute,
    status: m.status,
  }));

  return Response.json(payload);
}
