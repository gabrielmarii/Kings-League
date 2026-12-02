// Motor de simulação de uma partida de futebol 7 no formato Kings League.
// Dois tempos de 20 minutos, cartas secretas e, em caso de empate,
// disputa de pênaltis (não existe empate na tabela).
import { between, pick } from '../data/rng.js';
import { squadOf } from '../data/players.js';
import { FORMATIONS, SECRET_CARDS, autoLineup, fitOf, FIT_FACTOR } from '../data/tactics.js';

export const HALF = 20;
export const FULL = HALF * 2;
const POWER_MINUTES = 2; // duração de "gol em dobro" e "expulsão temporária"

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const avg = (list) => list.reduce((s, v) => s + v, 0) / list.length;

function weighted(rng, items, weightOf) {
  const total = items.reduce((s, it) => s + weightOf(it), 0);
  let r = rng() * total;
  for (const it of items) {
    r -= weightOf(it);
    if (r <= 0) return it;
  }
  return items[items.length - 1];
}

// Tática da IA: formação, postura e carta sorteadas a cada jogo.
export function aiTactics(teamId, rng) {
  const formation = pick(rng, Object.keys(FORMATIONS));
  return {
    formation,
    slots: autoLineup(formation, squadOf(teamId)),
    mentality: between(rng, 1, 3),
    pressing: between(rng, 0, 2),
    tempo: between(rng, 0, 2),
    card: pick(rng, SECRET_CARDS).id,
  };
}

// Garante uma escalação válida (7 jogadores diferentes do elenco).
function validTactics(teamId, tactics) {
  const squad = squadOf(teamId);
  const ids = new Set(squad.map((p) => p.id));
  const slots = tactics?.slots ?? [];
  const ok = FORMATIONS[tactics?.formation] && slots.length === 7 && new Set(slots).size === 7 && slots.every((id) => ids.has(id));
  if (ok) return tactics;
  const formation = FORMATIONS[tactics?.formation] ? tactics.formation : '2-3-1';
  return { mentality: 2, pressing: 1, tempo: 1, card: 'penalti', ...tactics, formation, slots: autoLineup(formation, squad) };
}

const POS_ATTACK = { ZAG: 0.6, ALA: 1, VOL: 0.9, MEI: 1.15, ATA: 1.3 };
const POS_DEFENSE = { ZAG: 1.3, ALA: 1, VOL: 1.1, MEI: 0.7, ATA: 0.5 };
const SCORER_W = { ZAG: 0.5, ALA: 1, VOL: 1, MEI: 2, ATA: 3.5 };
const ASSIST_W = { ZAG: 0.6, ALA: 1.4, VOL: 1.3, MEI: 2.5, ATA: 1.5 };

// Calcula as forças de um time a partir da escalação e das instruções.
function buildSide(teamId, rawTactics) {
  const tactics = validTactics(teamId, rawTactics);
  const squad = squadOf(teamId);
  const byId = Object.fromEntries(squad.map((p) => [p.id, p]));
  const layout = FORMATIONS[tactics.formation];
  const players = tactics.slots.map((id, i) => {
    const p = byId[id];
    const fit = FIT_FACTOR[fitOf(layout[i].slot, p.pos)];
    const cond = 0.85 + 0.15 * (p.fitness / 100);
    return { p, slot: layout[i].slot, k: fit * cond };
  });
  const gk = players[0];
  const field = players.slice(1);
  const a = (pl, key) => pl.p.attributes[key] * pl.k;
  const wavg = (list, val, w) => list.reduce((s, pl) => s + val(pl) * w(pl), 0) / list.reduce((s, pl) => s + w(pl), 0);

  const attack = wavg(field, (pl) => a(pl, 'finalizacao') * 0.4 + a(pl, 'drible') * 0.3 + a(pl, 'passe') * 0.3, (pl) => POS_ATTACK[pl.slot]);
  const defense = wavg(field, (pl) => a(pl, 'marcacao') * 0.5 + a(pl, 'posicionamento') * 0.3 + a(pl, 'fisico') * 0.2, (pl) => POS_DEFENSE[pl.slot]);
  const midfield = avg(field.map((pl) => a(pl, 'passe') * 0.6 + a(pl, 'fisico') * 0.2 + a(pl, 'velocidade') * 0.2));
  const keeper = a(gk, 'reflexo') * 0.6 + a(gk, 'posicionamento') * 0.4;

  return {
    teamId,
    tactics,
    gk: gk.p,
    field: field.map((pl) => pl.p),
    attack,
    defense,
    midfield,
    keeper,
    mentality: tactics.mentality - 2, // -2 (retranca) a +2 (tudo ao ataque)
    card: tactics.card,
  };
}

function pickScorer(rng, side, exclude) {
  const list = side.field.filter((p) => p.id !== exclude);
  return weighted(rng, list, (p) => SCORER_W[p.pos] * (p.attributes.finalizacao / 60) ** 3);
}

function pickAssist(rng, side, scorerId) {
  const list = side.field.filter((p) => p.id !== scorerId);
  return weighted(rng, list, (p) => ASSIST_W[p.pos] * (p.attributes.passe / 60) ** 2);
}

const bestBy = (list, key) => [...list].sort((x, y) => y.attributes[key] - x.attributes[key])[0];

// Simula uma partida. `rng` é uma função que devolve números em [0, 1).
export function simulateMatch(home, away, homeTactics, awayTactics, rng) {
  const sides = { h: buildSide(home, homeTactics), a: buildSide(away, awayTactics) };
  const other = (s) => (s === 'h' ? 'a' : 'h');
  const events = [];
  const score = { h: 0, a: 0 };
  const stats = { h: { shots: 0, onTarget: 0, poss: 0 }, a: { shots: 0, onTarget: 0, poss: 0 } };
  const pts = {}; // pontos para eleger o craque do jogo
  const shotLog = []; // [minuto, 0 mandante | 1 visitante, 1 se no alvo]
  const shot = (s, min, onTarget) => {
    stats[s].shots++;
    if (onTarget) stats[s].onTarget++;
    shotLog.push([min, s === 'h' ? 0 : 1, onTarget ? 1 : 0]);
  };

  const credit = (id, v) => { pts[id] = (pts[id] ?? 0) + v; };

  // --- Cartas secretas -------------------------------------------------
  const cards = { h: sides.h.card, a: sides.a.card };
  const active = { h: cards.h, a: cards.a };
  for (const s of ['h', 'a']) {
    if (cards[s] === 'roubo') {
      events.push({ min: 0, type: 'card', side: s, card: 'roubo' });
      active[s] = null;
      active[other(s)] = null; // a carta rival é anulada
      events.push({ min: 0, type: 'stolen', side: s, card: cards[other(s)] });
    }
  }
  const cardMinute = {};
  for (const s of ['h', 'a']) {
    if (active[s]) cardMinute[s] = between(rng, 4, FULL - 3);
  }
  const doubleUntil = { h: -1, a: -1 }; // gol em dobro até o minuto X
  const sinBinUntil = { h: -1, a: -1 }; // time com um a menos até o minuto X

  function goal(s, min, scorer, assist, kind) {
    const value = min <= doubleUntil[s] ? 2 : 1;
    score[s] += value;
    credit(scorer.id, 3);
    if (assist) credit(assist.id, 2);
    events.push({ min, type: 'goal', side: s, player: scorer.id, assist: assist?.id ?? null, value, kind });
  }

  function useCard(s, min) {
    const card = active[s];
    const rival = other(s);
    events.push({ min, type: 'card', side: s, card });
    if (card === 'penalti') {
      const taker = bestBy(sides[s].field, 'finalizacao');
      const p = clamp(0.74 + (taker.attributes.finalizacao - sides[rival].gk.attributes.reflexo) / 250, 0.55, 0.92);
      shot(s, min, true);
      if (rng() < p) goal(s, min, taker, null, 'penalti');
      else { events.push({ min, type: 'miss', side: s, player: taker.id, kind: 'penalti', keeper: sides[rival].gk.id }); credit(sides[rival].gk.id, 2); }
    } else if (card === 'shootout') {
      const taker = bestBy(sides[s].field, 'drible');
      const skill = (taker.attributes.drible + taker.attributes.finalizacao) / 2;
      const p = clamp(0.55 + (skill - sides[rival].gk.attributes.reflexo) / 200, 0.35, 0.8);
      shot(s, min, true);
      if (rng() < p) goal(s, min, taker, null, 'shootout');
      else { events.push({ min, type: 'miss', side: s, player: taker.id, kind: 'shootout', keeper: sides[rival].gk.id }); credit(sides[rival].gk.id, 2); }
    } else if (card === 'gol-dobro') {
      doubleUntil[s] = min + POWER_MINUTES;
    } else if (card === 'expulsao') {
      const out = bestBy(sides[rival].field, 'finalizacao');
      sinBinUntil[rival] = min + POWER_MINUTES;
      events.push({ min, type: 'sinbin', side: rival, player: out.id });
    }
  }

  // --- Minuto a minuto -------------------------------------------------
  for (let min = 1; min <= FULL; min++) {
    if (min === HALF + 1) events.push({ min: HALF, type: 'half' });
    for (const s of ['h', 'a']) if (cardMinute[s] === min) useCard(s, min);

    const down = { h: min <= sinBinUntil.h ? 1 : 0, a: min <= sinBinUntil.a ? 1 : 0 };
    const H = sides.h;
    const A = sides.a;
    const mid = { h: H.midfield * (1 - down.h * 0.15), a: A.midfield * (1 - down.a * 0.15) };
    const share = clamp(
      0.5 + (mid.h - mid.a) / 60 + (H.tactics.pressing - A.tactics.pressing) * 0.03 + (H.mentality - A.mentality) * 0.015,
      0.25, 0.75
    );
    stats.h.poss += share;
    stats.a.poss += 1 - share;

    const tempo = (H.tactics.tempo + A.tactics.tempo) / 2;
    // Pressa no fim do jogo: mais chances nos últimos minutos.
    const late = min > FULL - 4 ? 0.12 : 0;
    const chance = 0.56 + (tempo - 1) * 0.07 + (Math.abs(H.mentality) + Math.abs(A.mentality)) * 0.015 + late;
    if (rng() >= chance) continue;

    // Quem ataca: posse de bola + mentalidade.
    const atkShare = clamp(share + (H.mentality - A.mentality) * 0.03, 0.2, 0.8);
    const s = rng() < atkShare ? 'h' : 'a';
    const d = other(s);
    const atk = sides[s];
    const def = sides[d];
    const attack = atk.attack * (1 - down[s] * 0.15);
    const defense = def.defense * (1 - down[d] * 0.2) - def.mentality * 2;

    const quality = clamp(0.4 + (attack - defense) / 70 + atk.mentality * 0.03 + down[d] * 0.1, 0.12, 0.85);
    const scorer = pickScorer(rng, atk);
    const onTarget = rng() < 0.45 + quality * 0.3;
    shot(s, min, onTarget);
    if (!onTarget) continue;
    const pGoal = clamp(0.32 + quality * 0.35 + (scorer.attributes.finalizacao - def.keeper) / 200, 0.12, 0.8);
    if (rng() < pGoal) {
      const assist = rng() < 0.75 ? pickAssist(rng, atk, scorer.id) : null;
      goal(s, min, scorer, assist, 'jogada');
    } else {
      credit(def.gk.id, 1);
      if (quality > 0.55 && rng() < 0.6) events.push({ min, type: 'save', side: d, player: def.gk.id, shooter: scorer.id });
    }
  }

  // --- Pênaltis em caso de empate -------------------------------------
  let pens = null;
  let kicks = null;
  if (score.h === score.a) {
    kicks = [];
    const tally = { h: 0, a: 0 };
    const order = {
      h: [...sides.h.field].sort((x, y) => y.attributes.finalizacao - x.attributes.finalizacao),
      a: [...sides.a.field].sort((x, y) => y.attributes.finalizacao - x.attributes.finalizacao),
    };
    const kick = (s, i) => {
      const taker = order[s][i % order[s].length];
      const keeper = sides[other(s)].gk;
      const p = clamp(0.72 + (taker.attributes.finalizacao - keeper.attributes.reflexo) / 250, 0.5, 0.9);
      const scored = rng() < p;
      if (scored) tally[s]++;
      else credit(keeper.id, 1);
      kicks.push({ side: s, player: taker.id, scored });
    };
    const taken = { h: 0, a: 0 };
    const decided = () =>
      tally.h > tally.a + (5 - taken.a) || tally.a > tally.h + (5 - taken.h);
    let i = 0;
    for (; i < 5 && !decided(); i++) {
      kick('h', i); taken.h++;
      if (decided()) break;
      kick('a', i); taken.a++;
    }
    i = 5;
    while (tally.h === tally.a) {
      kick('h', i);
      kick('a', i);
      i++;
    }
    pens = [tally.h, tally.a];
  }

  // --- Craque do jogo -------------------------------------------------
  const winner = score.h !== score.a ? (score.h > score.a ? 'h' : 'a') : pens[0] > pens[1] ? 'h' : 'a';
  for (const p of [sides[winner].gk, ...sides[winner].field]) credit(p.id, 0.5);
  const everyone = [sides.h.gk, ...sides.h.field, sides.a.gk, ...sides.a.field];
  const mvp = everyone.reduce((best, p) => ((pts[p.id] ?? 0) + p.overall / 1000 > (pts[best.id] ?? 0) + best.overall / 1000 ? p : best));

  const totalPoss = stats.h.poss + stats.a.poss;
  return {
    hg: score.h,
    ag: score.a,
    pens,
    kicks,
    events,
    cards,
    mvp: mvp.id,
    lineups: { h: [sides.h.gk.id, ...sides.h.field.map((p) => p.id)], a: [sides.a.gk.id, ...sides.a.field.map((p) => p.id)] },
    shotLog,
    stats: {
      poss: [Math.round((stats.h.poss / totalPoss) * 100), 100 - Math.round((stats.h.poss / totalPoss) * 100)],
      shots: [stats.h.shots, stats.a.shots],
      onTarget: [stats.h.onTarget, stats.a.onTarget],
    },
  };
}
