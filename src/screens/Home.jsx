import { teamById } from '../data/teams.js';
import { squadOf } from '../data/players.js';
import { SEASON, computeTable, fmtDate, fmtTime } from '../data/season.js';
import { Panel, Crest, TeamName, Form, Rating } from '../components/ui.jsx';

export default function Home({ clubId, manager, go }) {
  const club = teamById(clubId);
  const table = computeTable(SEASON.matches);
  const pos = table.findIndex((r) => r.teamId === clubId) + 1;
  const row = table[pos - 1];
  const next = SEASON.matches.find((m) => !m.result && (m.home === clubId || m.away === clubId));
  const last = [...SEASON.matches].reverse().find((m) => m.result && (m.home === clubId || m.away === clubId));
  const squad = squadOf(clubId);
  const tired = squad.filter((p) => p.fitness < 80).length;
  const unhappy = squad.filter((p) => p.morale < 65).length;
  const scorers = squad
    .map((p) => ({ ...p, goals: SEASON.scorers[p.id] ?? 0 }))
    .filter((p) => p.goals > 0)
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 5);

  const inbox = [
    { from: club.president, subject: 'Boas-vindas ao clube', body: `Bem-vindo, ${manager}. Espero ver nosso time ${pos <= 8 ? 'se mantendo no G-8' : 'subindo na tabela'} nas próximas rodadas.`, tag: 'Diretoria' },
    { from: 'Departamento médico', subject: tired ? `${tired} jogador(es) abaixo de 80% de condição` : 'Elenco em boa forma física', body: tired ? 'Considere poupar alguns titulares na próxima rodada.' : 'Nenhuma preocupação física no momento.', tag: 'Médico' },
    { from: 'Liga', subject: 'Escolha sua carta secreta', body: 'Antes de cada partida você deve escolher uma carta secreta na tela de escalação.', tag: 'Liga' },
    ...(unhappy ? [{ from: 'Vestiário', subject: `${unhappy} jogador(es) insatisfeito(s)`, body: 'Alguns atletas querem mais minutos em campo.', tag: 'Elenco' }] : []),
  ];

  return (
    <div className="grid-home">
      <Panel title="Próxima partida" className="span-2" actions={<button className="btn btn-sm" onClick={() => go('lineup')}>Escalar time</button>}>
        {next ? (
          <div className="next-match">
            <div className="nm-team"><Crest teamId={next.home} size={56} /><strong>{teamById(next.home).name}</strong></div>
            <div className="nm-info">
              <span className="nm-round">Rodada {next.round}</span>
              <span className="nm-vs">x</span>
              <span>{fmtDate(next.date)} · {fmtTime(next.date)}</span>
              <span className="muted">Arena Coroa · 2 tempos de 20 min</span>
            </div>
            <div className="nm-team"><Crest teamId={next.away} size={56} /><strong>{teamById(next.away).name}</strong></div>
          </div>
        ) : <p>Temporada encerrada.</p>}
      </Panel>

      <Panel title="Situação na liga" actions={<button className="btn btn-sm" onClick={() => go('table')}>Tabela</button>}>
        <div className="stat-row">
          <div className="stat"><span className="stat-v">{pos}º</span><span className="stat-l">Posição</span></div>
          <div className="stat"><span className="stat-v">{row.pts}</span><span className="stat-l">Pontos</span></div>
          <div className="stat"><span className="stat-v">{row.gp - row.gc > 0 ? '+' : ''}{row.gp - row.gc}</span><span className="stat-l">Saldo</span></div>
        </div>
        <div className="row-between"><span className="muted">Últimos jogos</span><Form list={row.form} /></div>
        {last && (
          <div className="row-between">
            <span className="muted">Último resultado</span>
            <span className="last-result"><TeamName teamId={last.home} short /> <strong>{last.result.hg} x {last.result.ag}</strong> <TeamName teamId={last.away} short />{last.result.pens && <em className="muted"> ({last.result.pens[0]}-{last.result.pens[1]} pên.)</em>}</span>
          </div>
        )}
      </Panel>

      <Panel title="Caixa de entrada" className="span-2">
        <ul className="inbox">
          {inbox.map((m, i) => (
            <li key={i} className={i === 0 ? 'unread' : ''}>
              <span className={`tag tag-${m.tag}`}>{m.tag}</span>
              <div>
                <strong>{m.subject}</strong>
                <p>{m.body}</p>
              </div>
              <span className="muted inbox-from">{m.from}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Artilheiros do clube">
        {scorers.length ? (
          <table className="dt">
            <tbody>
              {scorers.map((p) => (
                <tr key={p.id}><td>{p.name}</td><td className="num">{p.pos}</td><td className="num"><strong>{p.goals}</strong></td></tr>
              ))}
            </tbody>
          </table>
        ) : <p className="muted">Nenhum gol marcado ainda.</p>}
      </Panel>

      <Panel title="Diretoria">
        <dl className="kv">
          <dt>Presidente</dt><dd>{club.president}</dd>
          <dt>Confiança</dt><dd><Rating value={pos <= 4 ? 88 : pos <= 8 ? 72 : 58} /></dd>
          <dt>Objetivo</dt><dd>{club.rating >= 77 ? 'Título' : club.rating >= 74 ? 'Playoffs' : 'Meio de tabela'}</dd>
        </dl>
      </Panel>

      <Panel title="Elenco">
        <dl className="kv">
          <dt>Jogadores</dt><dd>{squad.length} (10 + 2 curingas)</dd>
          <dt>Média geral</dt><dd><Rating value={Math.round(squad.reduce((s, p) => s + p.overall, 0) / squad.length)} /></dd>
          <dt>Cansados</dt><dd>{tired}</dd>
        </dl>
        <button className="btn btn-sm btn-block" onClick={() => go('squad')}>Ver elenco</button>
      </Panel>
    </div>
  );
}
