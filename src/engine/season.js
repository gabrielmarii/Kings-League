// Estado da temporada: junta o calendário fixo com os resultados
// simulados que ficam no save, e avança rodada a rodada.
import { createRng } from '../data/rng.js';
import { SEASON } from '../data/season.js';
import { simulateMatch, aiTactics } from './match.js';

const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

// Monta a visão atual da temporada a partir dos jogos simulados (`played`).
export function seasonState(played = {}) {
  const matches = SEASON.matches.map((m) => (played[m.id] ? { ...m, result: played[m.id] } : m));
  const scorers = { ...SEASON.scorers };
  const assists = {};
  for (const id of Object.keys(played)) {
    for (const e of played[id].events ?? []) {
      if (e.type !== 'goal') continue;
      scorers[e.player] = (scorers[e.player] ?? 0) + 1;
      if (e.assist) assists[e.assist] = (assists[e.assist] ?? 0) + 1;
    }
  }
  const pending = matches.find((m) => !m.result);
  const currentRound = pending ? pending.round : null;
  const totalRounds = Math.max(...matches.map((m) => m.round));
  const roundDate = (r) => matches.find((m) => m.round === r).date;
  const date = currentRound ? addDays(roundDate(currentRound), -3) : addDays(roundDate(totalRounds), 1);
  date.setHours(9, 0, 0, 0);
  return { matches, scorers, assists, currentRound, totalRounds, date };
}

// Simula todos os jogos da rodada atual. Devolve { matchId: resultado }.
export function simulateRound(season, clubId, tactics, seed = Date.now()) {
  const rng = createRng(seed);
  const out = {};
  for (const m of season.matches) {
    if (m.round !== season.currentRound || m.result) continue;
    const ht = m.home === clubId ? tactics : aiTactics(m.home, rng);
    const at = m.away === clubId ? tactics : aiTactics(m.away, rng);
    out[m.id] = simulateMatch(m.home, m.away, ht, at, rng);
  }
  return out;
}
