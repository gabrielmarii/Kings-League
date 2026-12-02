import { PLAYERS } from '../data/players.js';
import { computeTable } from '../data/season.js';
import { Panel, TeamName, Form } from '../components/ui.jsx';

export default function LeagueTable({ clubId, season }) {
  const table = computeTable(season.matches);
  const scorers = Object.entries(season.scorers)
    .map(([id, g]) => ({ p: PLAYERS.find((x) => x.id === id), g }))
    .sort((a, b) => b.g - a.g || (season.assists[b.p.id] ?? 0) - (season.assists[a.p.id] ?? 0))
    .slice(0, 10);

  return (
    <div className="grid-split">
      <Panel title="Classificação · Fase regular">
        <div className="table-wrap">
          <table className="dt league">
            <thead>
              <tr>
                <th className="num">#</th><th>Clube</th>
                <th className="num" title="Jogos">J</th>
                <th className="num" title="Vitórias">V</th>
                <th className="num" title="Vitórias nos pênaltis">VP</th>
                <th className="num" title="Derrotas nos pênaltis">DP</th>
                <th className="num" title="Derrotas">D</th>
                <th className="num" title="Gols pró">GP</th>
                <th className="num" title="Gols contra">GC</th>
                <th className="num" title="Saldo de gols">SG</th>
                <th className="num">Pts</th>
                <th>Forma</th>
              </tr>
            </thead>
            <tbody>
              {table.map((r, i) => (
                <tr key={r.teamId} className={`${r.teamId === clubId ? 'mine-row' : ''} ${i < 2 ? 'zone-semi' : i < 8 ? 'zone-po' : ''}`}>
                  <td className="num">{i + 1}</td>
                  <td><TeamName teamId={r.teamId} highlight={clubId} /></td>
                  <td className="num">{r.j}</td>
                  <td className="num">{r.v}</td>
                  <td className="num">{r.vp}</td>
                  <td className="num">{r.dp}</td>
                  <td className="num">{r.d}</td>
                  <td className="num">{r.gp}</td>
                  <td className="num">{r.gc}</td>
                  <td className="num">{r.gp - r.gc}</td>
                  <td className="num"><strong>{r.pts}</strong></td>
                  <td><Form list={r.form} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="legend">
          <span><i className="dot zone-semi" /> 1º e 2º: direto às semifinais</span>
          <span><i className="dot zone-po" /> 3º a 8º: quartas de final</span>
          <span className="muted">Vitória 3 pts · vitória nos pênaltis 2 · derrota nos pênaltis 1</span>
        </div>
      </Panel>

      <Panel title="Artilharia">
        <table className="dt">
          <thead><tr><th className="num">#</th><th>Jogador</th><th>Clube</th><th className="num" title="Assistências">Ast</th><th className="num">Gols</th></tr></thead>
          <tbody>
            {scorers.map(({ p, g }, i) => (
              <tr key={p.id} className={p.teamId === clubId ? 'mine-row' : ''}>
                <td className="num">{i + 1}</td>
                <td>{p.name}</td>
                <td><TeamName teamId={p.teamId} short /></td>
                <td className="num muted">{season.assists[p.id] ?? 0}</td>
                <td className="num"><strong>{g}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
