import { useMemo, useState } from 'react';
import { squadOf, POSITIONS, ATTR_LABELS } from '../data/players.js';
import { Panel, Rating, Bar, PosTag, money } from '../components/ui.jsx';

const COLS = [
  { key: 'number', label: 'Nº', num: true },
  { key: 'name', label: 'Nome' },
  { key: 'pos', label: 'Pos' },
  { key: 'age', label: 'Idade', num: true },
  { key: 'overall', label: 'Geral', num: true },
  { key: 'fitness', label: 'Condição', num: true },
  { key: 'morale', label: 'Moral', num: true },
  { key: 'goals', label: 'Gols', num: true },
  { key: 'assists', label: 'Ast', num: true },
  { key: 'value', label: 'Valor', num: true },
  { key: 'salary', label: 'Salário', num: true },
];

const POS_ORDER = ['GOL', 'ZAG', 'ALA', 'VOL', 'MEI', 'ATA'];

export default function Squad({ clubId, lineupIds, season }) {
  const [sort, setSort] = useState({ key: 'pos', dir: 1 });
  const [selId, setSelId] = useState(null);
  const [filter, setFilter] = useState('Todos');

  const squad = useMemo(
    () => squadOf(clubId).map((p) => ({ ...p, goals: season.scorers[p.id] ?? 0, assists: season.assists[p.id] ?? 0 })),
    [clubId, season]
  );

  const rows = useMemo(() => {
    const list = squad.filter((p) => filter === 'Todos' || POSITIONS[p.pos].group === filter);
    return list.sort((a, b) => {
      const k = sort.key;
      const va = k === 'pos' ? POS_ORDER.indexOf(a.pos) : a[k];
      const vb = k === 'pos' ? POS_ORDER.indexOf(b.pos) : b[k];
      if (va < vb) return -sort.dir;
      if (va > vb) return sort.dir;
      return b.overall - a.overall;
    });
  }, [squad, sort, filter]);

  const sel = squad.find((p) => p.id === selId) ?? rows[0];

  const clickHead = (key) =>
    setSort((s) => (s.key === key ? { key, dir: -s.dir } : { key, dir: key === 'name' || key === 'pos' ? 1 : -1 }));

  return (
    <div className="grid-split">
      <Panel
        title={`Elenco · ${squad.length} jogadores`}
        actions={
          <div className="seg">
            {['Todos', 'GOL', 'DEF', 'MEI', 'ATA'].map((f) => (
              <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        }
      >
        <div className="table-wrap">
          <table className="dt dt-hover">
            <thead>
              <tr>
                {COLS.map((c) => (
                  <th key={c.key} className={c.num ? 'num' : ''} onClick={() => clickHead(c.key)}>
                    {c.label}{sort.key === c.key ? (sort.dir > 0 ? ' ▲' : ' ▼') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className={sel?.id === p.id ? 'selected' : ''} onClick={() => setSelId(p.id)}>
                  <td className="num muted">{p.number}</td>
                  <td>
                    {p.name}
                    {lineupIds.includes(p.id) && <span className="badge badge-starter" title="Titular">TIT</span>}
                    {p.wildcard && <span className="badge badge-wild" title="Curinga">CUR</span>}
                  </td>
                  <td><PosTag pos={p.pos} /></td>
                  <td className="num">{p.age}</td>
                  <td className="num"><Rating value={p.overall} /></td>
                  <td className="num"><span className="mini-bar"><Bar value={p.fitness} /></span>{p.fitness}%</td>
                  <td className="num">{p.morale >= 85 ? 'Ótima' : p.morale >= 70 ? 'Boa' : p.morale >= 60 ? 'Regular' : 'Baixa'}</td>
                  <td className="num">{p.goals}</td>
                  <td className="num">{p.assists}</td>
                  <td className="num">{money(p.value)}</td>
                  <td className="num">{money(p.salary)}/m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      {sel && (
        <Panel title="Perfil do jogador" className="player-card">
          <div className="pc-head">
            <span className="pc-number">{sel.number}</span>
            <div>
              <h2>{sel.name}</h2>
              <p className="muted">{POSITIONS[sel.pos].label} · {sel.age} anos {sel.wildcard && '· Curinga'}</p>
            </div>
            <Rating value={sel.overall} />
          </div>
          <h4>Atributos</h4>
          <ul className="attrs">
            {Object.entries(sel.attributes).map(([k, v]) => (
              <li key={k}><span>{ATTR_LABELS[k]}</span><Bar value={v} /><strong>{v}</strong></li>
            ))}
          </ul>
          <dl className="kv">
            <dt>Condição</dt><dd>{sel.fitness}%</dd>
            <dt>Valor de mercado</dt><dd>{money(sel.value)}</dd>
            <dt>Salário</dt><dd>{money(sel.salary)}/mês</dd>
            <dt>Gols na temporada</dt><dd>{sel.goals}</dd>
            <dt>Assistências</dt><dd>{sel.assists}</dd>
          </dl>
        </Panel>
      )}
    </div>
  );
}
