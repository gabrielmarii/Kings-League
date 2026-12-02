import { useEffect, useState } from 'react';
import { teamById } from '../data/teams.js';
import { PLAYERS } from '../data/players.js';
import { SECRET_CARDS } from '../data/tactics.js';
import { HALF, FULL } from '../engine/match.js';
import { Panel, Crest, TeamName, PosTag } from '../components/ui.jsx';

const byId = Object.fromEntries(PLAYERS.map((p) => [p.id, p]));
const nameOf = (id) => byId[id]?.name ?? '?';
const cardName = (id) => SECRET_CARDS.find((c) => c.id === id)?.name ?? '—';
const SPEEDS = { normal: 420, rapido: 140 };

// Placar até o minuto `t` (gols em dobro contam 2).
function scoreAt(result, t) {
  const s = [0, 0];
  for (const e of result.events) if (e.type === 'goal' && e.min <= t) s[e.side === 'h' ? 0 : 1] += e.value;
  return s;
}

function describe(e, m) {
  const team = (side) => teamById(side === 'h' ? m.home : m.away).short;
  switch (e.type) {
    case 'goal': {
      const how = e.kind === 'penalti' ? ' de pênalti' : e.kind === 'shootout' ? ' no shootout' : '';
      const extra = e.value === 2 ? ' Gol em dobro, vale 2!' : '';
      const assist = e.assist ? ` Assistência de ${nameOf(e.assist)}.` : '';
      return { icon: '⚽', cls: 'ev-goal', text: `GOL do ${team(e.side)}! ${nameOf(e.player)} marca${how}.${assist}${extra}` };
    }
    case 'miss':
      return {
        icon: '✋',
        cls: 'ev-miss',
        text: e.kind === 'penalti'
          ? `${nameOf(e.player)} (${team(e.side)}) desperdiça o pênalti da carta secreta. ${nameOf(e.keeper)} defende!`
          : `${nameOf(e.player)} (${team(e.side)}) parte no shootout, mas ${nameOf(e.keeper)} fecha o gol.`,
      };
    case 'card': {
      const what = {
        penalti: 'Vai cobrar um pênalti agora.',
        'gol-dobro': 'Gols do time valem dois nos próximos 2 minutos.',
        expulsao: 'Um rival vai ficar 2 minutos fora.',
        roubo: 'A carta do adversário está anulada.',
        shootout: 'Um mano a mano com o goleiro, saindo do meio-campo.',
      }[e.card];
      return { icon: '🂠', cls: 'ev-card', text: `${team(e.side)} revela a carta secreta: ${cardName(e.card)}. ${what}` };
    }
    case 'stolen':
      return { icon: '🂠', cls: 'ev-card', text: `A carta ${cardName(e.card)} do ${team(e.side === 'h' ? 'a' : 'h')} foi roubada e não vale neste jogo.` };
    case 'sinbin':
      return { icon: '⏱', cls: 'ev-sinbin', text: `${nameOf(e.player)} (${team(e.side)}) fica 2 minutos fora de campo. ${team(e.side)} joga com um a menos.` };
    case 'save':
      return { icon: '🧤', cls: 'ev-save', text: `Grande defesa de ${nameOf(e.player)} (${team(e.side)}) no chute de ${nameOf(e.shooter)}.` };
    case 'half':
      return { icon: '⏸', cls: 'ev-half', text: 'Intervalo.' };
    default:
      return { icon: '·', cls: '', text: '' };
  }
}

export default function MatchDay({ season, matchId, clubId, live, onClose, onTable }) {
  const match = season.matches.find((m) => m.id === matchId);
  const r = match.result;
  const kicks = r.kicks ?? [];
  const end = FULL + kicks.length; // cada cobrança de pênalti é um "passo" depois do fim
  const [t, setT] = useState(live ? 0 : end);
  const [speed, setSpeed] = useState('normal');
  const done = t >= end;

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setT((v) => Math.min(end, v + 1)), SPEEDS[speed]);
    return () => clearTimeout(id);
  }, [t, done, end, speed]);

  const minute = Math.min(t, FULL);
  const [hs, as] = scoreAt(r, minute);
  const pensShown = kicks.slice(0, Math.max(0, t - FULL));
  const pensScore = [pensShown.filter((k) => k.side === 'h' && k.scored).length, pensShown.filter((k) => k.side === 'a' && k.scored).length];

  const clock = done
    ? 'Fim de jogo'
    : t > FULL || (t === FULL && kicks.length)
      ? 'Pênaltis'
      : t === HALF
        ? 'Intervalo'
        : `${t}'`;

  const feed = r.events.filter((e) => e.min <= minute).reverse();

  const shots = (side, onTarget) => (r.shotLog ?? []).filter(([mn, s, on]) => mn <= minute && s === side && (!onTarget || on)).length;
  const others = season.matches.filter((m) => m.round === match.round && m.id !== match.id);

  // Carta secreta só aparece depois de revelada (a do seu clube você já conhece).
  const cardLabel = (side) => {
    const teamId = side === 'h' ? match.home : match.away;
    const stolen = r.events.some((e) => e.type === 'stolen' && e.side !== side && e.min <= minute);
    const revealed = r.events.some((e) => e.type === 'card' && e.side === side && e.min <= minute);
    if (stolen) return `${cardName(r.cards?.[side])} (anulada)`;
    if (revealed || done || teamId === clubId) return cardName(r.cards?.[side]);
    return 'secreta';
  };

  const lineup = (side) => {
    const goals = r.events.filter((e) => e.type === 'goal' && e.side === side && e.min <= minute);
    return (r.lineups?.[side] ?? []).map((id) => ({ p: byId[id], g: goals.filter((e) => e.player === id).length, a: goals.filter((e) => e.assist === id).length }));
  };

  const stats = [
    ['Posse de bola', `${r.stats.poss[0]}%`, `${r.stats.poss[1]}%`, r.stats.poss[0], r.stats.poss[1]],
    ['Finalizações', shots(0), shots(1), shots(0), shots(1)],
    ['No alvo', shots(0, true), shots(1, true), shots(0, true), shots(1, true)],
  ];

  return (
    <div className="matchday">
      <section className="scoreboard">
        <div className="sb-team">
          <Crest teamId={match.home} size={54} />
          <strong className={match.home === clubId ? 'mine' : ''}>{teamById(match.home).name}</strong>
          <span className="muted small">Carta: {cardLabel('h')}</span>
        </div>
        <div className="sb-center">
          <span className="sb-round">{match.round}ª rodada · Arena Coroa</span>
          <span className="sb-score">{hs} <i>x</i> {as}</span>
          {kicks.length > 0 && t > FULL && <span className="sb-pens">Pênaltis {pensScore[0]} - {pensScore[1]}</span>}
          <span className={`sb-clock ${done ? 'over' : ''}`}>{clock}</span>
          <span className="sb-progress"><span style={{ width: `${(minute / FULL) * 100}%` }} /></span>
        </div>
        <div className="sb-team">
          <Crest teamId={match.away} size={54} />
          <strong className={match.away === clubId ? 'mine' : ''}>{teamById(match.away).name}</strong>
          <span className="muted small">Carta: {cardLabel('a')}</span>
        </div>
      </section>

      <div className="match-controls">
        {!done ? (
          <>
            <div className="seg">
              <button className={speed === 'normal' ? 'active' : ''} onClick={() => setSpeed('normal')}>Normal</button>
              <button className={speed === 'rapido' ? 'active' : ''} onClick={() => setSpeed('rapido')}>Rápido</button>
            </div>
            <button className="btn btn-sm" onClick={() => setT(end)}>Pular para o fim ⏭</button>
          </>
        ) : (
          <>
            {r.mvp && <span className="mvp">★ Craque do jogo: <strong>{nameOf(r.mvp)}</strong> <span className="muted">({teamById(byId[r.mvp].teamId).short})</span></span>}
            <button className="btn btn-sm" onClick={onTable}>Classificação</button>
            <button className="btn btn-primary btn-sm" onClick={onClose}>Continuar ▶</button>
          </>
        )}
      </div>

      <div className="grid-match">
        <Panel title="Lances">
          {feed.length === 0 ? (
            <p className="muted">Bola rolando…</p>
          ) : (
            <ul className="feed">
              {feed.map((e, i) => {
                const d = describe(e, match);
                return (
                  <li key={`${e.min}-${e.type}-${i}`} className={`${d.cls} ${e.side ? `side-${e.side}` : ''}`}>
                    <span className="ev-min">{e.min}'</span>
                    <span className="ev-icon">{d.icon}</span>
                    <span>{d.text}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {pensShown.length > 0 && (
            <div className="pens">
              <h4>Disputa de pênaltis</h4>
              {['h', 'a'].map((s) => (
                <div key={s} className="pens-row">
                  <TeamName teamId={s === 'h' ? match.home : match.away} short />
                  {pensShown.filter((k) => k.side === s).map((k, i) => (
                    <span key={i} className={`pen ${k.scored ? 'in' : 'out'}`} title={nameOf(k.player)}>{k.scored ? '●' : '✕'}</span>
                  ))}
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="col">
          <Panel title="Estatísticas">
            <ul className="mstats">
              {stats.map(([label, a, b, va, vb]) => (
                <li key={label}>
                  <span className="ms-v">{a}</span>
                  <span className="ms-l">
                    {label}
                    <span className="ms-bar">
                      <span className="ms-h" style={{ flex: va || 0.0001 }} />
                      <span className="ms-a" style={{ flex: vb || 0.0001 }} />
                    </span>
                  </span>
                  <span className="ms-v">{b}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Outros jogos da rodada">
            <table className="dt fixtures">
              <tbody>
                {others.map((m) => {
                  const [a, b] = scoreAt(m.result, minute);
                  return (
                    <tr key={m.id}>
                      <td className="right"><TeamName teamId={m.home} short /></td>
                      <td className="center"><span className="score">{a} x {b}</span>{done && m.result.pens && <small className="muted"> ({m.result.pens[0]}-{m.result.pens[1]})</small>}</td>
                      <td><TeamName teamId={m.away} short /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>

          {r.lineups && (
            <Panel title="Escalações">
              <div className="lineups">
                {['h', 'a'].map((s) => (
                  <ul key={s}>
                    {lineup(s).map(({ p, g, a }) => (
                      <li key={p.id}>
                        <PosTag pos={p.pos} /> <span>{p.name}</span>
                        {g > 0 && <span className="lu-ev" title="Gols">{'⚽'.repeat(g)}</span>}
                        {a > 0 && <span className="lu-ev muted" title="Assistências">A{a > 1 ? a : ''}</span>}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
