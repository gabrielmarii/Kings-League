import { useState } from 'react';
import { squadOf } from '../data/players.js';
import { FORMATIONS, MENTALITY, PRESSING, TEMPO, SECRET_CARDS, autoLineup } from '../data/tactics.js';
import { teamById } from '../data/teams.js';
import { Panel, Rating, PosTag } from '../components/ui.jsx';

// Quais posições se encaixam bem em cada vaga do campo.
const FIT = {
  GOL: ['GOL'],
  ZAG: ['ZAG'],
  ALA: ['ALA'],
  VOL: ['VOL', 'MEI'],
  MEI: ['MEI', 'VOL'],
  ATA: ['ATA'],
};
const PARTIAL = { ZAG: ['ALA', 'VOL'], ALA: ['ZAG', 'MEI'], VOL: ['ZAG'], MEI: ['ATA', 'ALA'], ATA: ['MEI'] };

function fitOf(slot, pos) {
  if (FIT[slot].includes(pos)) return 'good';
  if (PARTIAL[slot]?.includes(pos)) return 'partial';
  return 'bad';
}

export default function Lineup({ clubId, tactics, setTactics }) {
  const [selected, setSelected] = useState(null); // { kind: 'slot', index } | { kind: 'bench', id }
  const squad = squadOf(clubId);
  const byId = Object.fromEntries(squad.map((p) => [p.id, p]));
  const layout = FORMATIONS[tactics.formation];
  const bench = squad.filter((p) => !tactics.slots.includes(p.id));
  const team = teamById(clubId);

  const starters = tactics.slots.map((id) => byId[id]);
  const strength = Math.round(
    starters.reduce((s, p, i) => s + p.overall * (fitOf(layout[i].slot, p.pos) === 'good' ? 1 : fitOf(layout[i].slot, p.pos) === 'partial' ? 0.92 : 0.75), 0) / 7
  );

  const update = (patch) => setTactics({ ...tactics, ...patch });

  function clickSlot(index) {
    if (!selected) return setSelected({ kind: 'slot', index });
    const slots = [...tactics.slots];
    if (selected.kind === 'slot') {
      if (selected.index !== index) [slots[selected.index], slots[index]] = [slots[index], slots[selected.index]];
    } else {
      slots[index] = selected.id;
    }
    update({ slots });
    setSelected(null);
  }

  function clickBench(id) {
    if (selected?.kind === 'slot') {
      const slots = [...tactics.slots];
      slots[selected.index] = id;
      update({ slots });
      setSelected(null);
    } else {
      setSelected(selected?.id === id ? null : { kind: 'bench', id });
    }
  }

  const hint = !selected
    ? 'Clique em um jogador para trocar de posição ou substituir.'
    : selected.kind === 'slot'
      ? `Selecionado: ${byId[tactics.slots[selected.index]].name}. Clique em outra vaga ou em um reserva.`
      : `Selecionado: ${byId[selected.id].name}. Clique na vaga do campo onde ele vai jogar.`;

  return (
    <div className="grid-lineup">
      <Panel
        title="Escalação"
        actions={
          <>
            <select value={tactics.formation} onChange={(e) => update({ formation: e.target.value })} aria-label="Formação">
              {Object.keys(FORMATIONS).map((f) => <option key={f} value={f}>1-{f}</option>)}
            </select>
            <button className="btn btn-sm" onClick={() => update({ slots: autoLineup(tactics.formation, squad) })}>Automática</button>
          </>
        }
      >
        <p className="hint">{hint}</p>
        <div className="pitch">
          <div className="pitch-lines">
            <span className="pl-mid" /><span className="pl-circle" />
            <span className="pl-box pl-box-top" /><span className="pl-box pl-box-bottom" />
          </div>
          {layout.map((pos, i) => {
            const p = byId[tactics.slots[i]];
            const fit = fitOf(pos.slot, p.pos);
            const isSel = selected?.kind === 'slot' && selected.index === i;
            return (
              <button
                key={i}
                className={`pitch-player fit-${fit} ${isSel ? 'sel' : ''}`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                onClick={() => clickSlot(i)}
                title={fit === 'good' ? 'Posição ideal' : fit === 'partial' ? 'Adaptado' : 'Fora de posição'}
              >
                <span className="pp-shirt" style={{ background: pos.slot === 'GOL' ? '#f5b700' : team.colors[0], color: pos.slot === 'GOL' ? '#111' : '#fff' }}>
                  {p.number}
                </span>
                <span className="pp-name">{p.name.split(' ')[0]}</span>
                <span className="pp-meta">{pos.slot} · {p.overall}</span>
              </button>
            );
          })}
        </div>
        <div className="legend">
          <span><i className="dot fit-good" /> Posição ideal</span>
          <span><i className="dot fit-partial" /> Adaptado</span>
          <span><i className="dot fit-bad" /> Fora de posição</span>
        </div>
      </Panel>

      <div className="col">
        <Panel title={`Reservas (${bench.length})`}>
          <table className="dt dt-hover">
            <tbody>
              {bench.map((p) => (
                <tr key={p.id} className={selected?.id === p.id ? 'selected' : ''} onClick={() => clickBench(p.id)}>
                  <td className="num muted">{p.number}</td>
                  <td>{p.name}{p.wildcard && <span className="badge badge-wild">CUR</span>}</td>
                  <td><PosTag pos={p.pos} /></td>
                  <td className="num"><Rating value={p.overall} /></td>
                  <td className="num muted">{p.fitness}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">Substituições ilimitadas, como na Kings League.</p>
        </Panel>

        <Panel title="Instruções de jogo">
          <div className="force">
            <span>Força do time titular</span>
            <Rating value={strength} />
          </div>
          <label className="field">
            <span>Mentalidade</span>
            <input type="range" min="0" max={MENTALITY.length - 1} value={tactics.mentality} onChange={(e) => update({ mentality: +e.target.value })} />
            <em>{MENTALITY[tactics.mentality]}</em>
          </label>
          <div className="field">
            <span>Pressão</span>
            <div className="seg">
              {PRESSING.map((v, i) => <button key={v} className={tactics.pressing === i ? 'active' : ''} onClick={() => update({ pressing: i })}>{v}</button>)}
            </div>
          </div>
          <div className="field">
            <span>Ritmo</span>
            <div className="seg">
              {TEMPO.map((v, i) => <button key={v} className={tactics.tempo === i ? 'active' : ''} onClick={() => update({ tempo: i })}>{v}</button>)}
            </div>
          </div>
        </Panel>

        <Panel title="Carta secreta">
          <div className="cards">
            {SECRET_CARDS.map((c) => (
              <button key={c.id} className={`secret-card ${tactics.card === c.id ? 'active' : ''}`} onClick={() => update({ card: c.id })}>
                <strong>{c.name}</strong>
                <span>{c.desc}</span>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
