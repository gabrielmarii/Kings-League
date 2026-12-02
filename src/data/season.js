import { createRng, between } from './rng.js';
import { TEAMS } from './teams.js';
import { squadOf } from './players.js';

// Calendário em turno único (todos contra todos), método do círculo.
function roundRobin(ids) {
  const list = [...ids];
  const rounds = [];
  const n = list.length;
  for (let r = 0; r < n - 1; r++) {
    const games = [];
    for (let i = 0; i < n / 2; i++) {
      const a = list[i];
      const b = list[n - 1 - i];
      games.push(r % 2 === 0 ? [a, b] : [b, a]);
    }
    rounds.push(games);
    list.splice(1, 0, list.pop());
  }
  return rounds;
}

const FIRST_MATCHDAY = new Date('2027-01-10T15:00:00');
export const PLAYED_ROUNDS = 4;

const addDays = (d, n) => new Date(d.getTime() + n * 86400000);

export const CURRENT_DATE = addDays(FIRST_MATCHDAY, PLAYED_ROUNDS * 7 - 3);

// Resultado fictício. Na Kings League não existe empate:
// empate no tempo normal vai para os pênaltis (estilo shootout).
function fakeResult(rng, home, away) {
  const h = TEAMS.find((t) => t.id === home);
  const a = TEAMS.find((t) => t.id === away);
  const bias = (h.rating - a.rating) / 10;
  const hg = Math.max(0, between(rng, 0, 6) + Math.round(bias));
  const ag = Math.max(0, between(rng, 0, 6) - Math.round(bias));
  let pens = null;
  if (hg === ag) {
    const ph = between(rng, 1, 5);
    let pa = between(rng, 1, 5);
    if (pa === ph) pa = ph > 1 ? ph - 1 : ph + 1;
    pens = [ph, pa];
  }
  return { hg, ag, pens };
}

function buildSeason() {
  const rng = createRng(2027);
  const rounds = roundRobin(TEAMS.map((t) => t.id));
  const scorers = {};
  const matches = [];
  rounds.forEach((games, r) => {
    const date = addDays(FIRST_MATCHDAY, r * 7);
    games.forEach(([home, away], g) => {
      const kickoff = new Date(date.getTime() + g * 3600000);
      const m = { id: `r${r + 1}g${g + 1}`, round: r + 1, home, away, date: kickoff, result: null };
      if (r < PLAYED_ROUNDS) {
        m.result = fakeResult(rng, home, away);
        for (const [teamId, goals] of [[home, m.result.hg], [away, m.result.ag]]) {
          const outfield = squadOf(teamId).filter((p) => p.pos !== 'GOL');
          for (let i = 0; i < goals; i++) {
            const weighted = outfield.filter((p) => p.pos === 'ATA' || rng() < 0.35);
            const p = weighted[Math.floor(rng() * weighted.length)] ?? outfield[0];
            scorers[p.id] = (scorers[p.id] ?? 0) + 1;
          }
        }
      }
      matches.push(m);
    });
  });
  return { matches, scorers };
}

export const SEASON = buildSeason();

export function winnerOf(m) {
  const { hg, ag, pens } = m.result;
  if (hg !== ag) return hg > ag ? m.home : m.away;
  return pens[0] > pens[1] ? m.home : m.away;
}

// Pontuação: vitória 3, vitória nos pênaltis 2, derrota nos pênaltis 1, derrota 0.
export function computeTable(matches) {
  const rows = Object.fromEntries(
    TEAMS.map((t) => [t.id, { teamId: t.id, j: 0, v: 0, vp: 0, dp: 0, d: 0, gp: 0, gc: 0, pts: 0, form: [] }])
  );
  for (const m of matches) {
    if (!m.result) continue;
    const { hg, ag, pens } = m.result;
    const h = rows[m.home];
    const a = rows[m.away];
    h.j++; a.j++;
    h.gp += hg; h.gc += ag; a.gp += ag; a.gc += hg;
    const winner = winnerOf(m);
    const [w, l] = winner === m.home ? [h, a] : [a, h];
    if (pens) {
      w.vp++; w.pts += 2; w.form.push('VP');
      l.dp++; l.pts += 1; l.form.push('DP');
    } else {
      w.v++; w.pts += 3; w.form.push('V');
      l.d++; l.form.push('D');
    }
  }
  return Object.values(rows).sort(
    (x, y) => y.pts - x.pts || (y.gp - y.gc) - (x.gp - x.gc) || y.gp - x.gp
  );
}

export const fmtDate = (d) =>
  d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
export const fmtTime = (d) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
