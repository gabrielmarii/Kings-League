import { useState } from 'react';
import { fmtDate, fmtTime } from '../data/season.js';
import { Panel, TeamName } from '../components/ui.jsx';

export default function Fixtures({ clubId, season, onOpenMatch }) {
  const [mode, setMode] = useState('meu');
  const rounds = season.totalRounds;
  const [round, setRound] = useState(season.currentRound ?? rounds);

  const myMatches = season.matches.filter((m) => m.home === clubId || m.away === clubId);
  const roundMatches = season.matches.filter((m) => m.round === round);
  // Jogos simulados têm relatório com eventos; os iniciais só têm placar.
  const hasReport = (m) => !!m.result?.events;
  const rowProps = (m) => (hasReport(m) ? { onClick: () => onOpenMatch(m.id), title: 'Ver resumo da partida', style: { cursor: 'pointer' } } : {});

  const Score = ({ m }) =>
    m.result ? (
      <span className="score">
        {m.result.hg} x {m.result.ag}
        {m.result.pens && <small> ({m.result.pens[0]}-{m.result.pens[1]} pên.)</small>}
      </span>
    ) : (
      <span className="score upcoming">{fmtTime(m.date)}</span>
    );

  const outcome = (m) => {
    if (!m.result) return null;
    const { hg, ag, pens } = m.result;
    const mineHome = m.home === clubId;
    const won = hg !== ag ? (hg > ag) === mineHome : (pens[0] > pens[1]) === mineHome;
    const code = pens ? (won ? 'VP' : 'DP') : won ? 'V' : 'D';
    return <span className={`form-chip f-${code}`}>{code}</span>;
  };

  return (
    <Panel
      title="Calendário"
      actions={
        <div className="seg">
          <button className={mode === 'meu' ? 'active' : ''} onClick={() => setMode('meu')}>Meu clube</button>
          <button className={mode === 'rodada' ? 'active' : ''} onClick={() => setMode('rodada')}>Por rodada</button>
        </div>
      }
    >
      {mode === 'meu' ? (
        <table className="dt fixtures">
          <thead><tr><th>Rod.</th><th>Data</th><th className="right">Mandante</th><th className="center">Placar</th><th>Visitante</th><th /></tr></thead>
          <tbody>
            {myMatches.map((m) => (
              <tr key={m.id} className={!m.result && m.round === season.currentRound ? 'next-row' : ''} {...rowProps(m)}>
                <td>{m.round}ª</td>
                <td className="muted">{fmtDate(m.date)}</td>
                <td className="right"><TeamName teamId={m.home} highlight={clubId} /></td>
                <td className="center"><Score m={m} /></td>
                <td><TeamName teamId={m.away} highlight={clubId} /></td>
                <td>{outcome(m)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <div className="round-nav">
            <button className="btn btn-sm" disabled={round <= 1} onClick={() => setRound(round - 1)}>◀</button>
            <strong>{round}ª rodada</strong>
            <span className="muted">{fmtDate(roundMatches[0].date)}</span>
            <button className="btn btn-sm" disabled={round >= rounds} onClick={() => setRound(round + 1)}>▶</button>
          </div>
          <table className="dt fixtures">
            <tbody>
              {roundMatches.map((m) => (
                <tr key={m.id} className={m.home === clubId || m.away === clubId ? 'mine-row' : ''} {...rowProps(m)}>
                  <td className="right"><TeamName teamId={m.home} highlight={clubId} /></td>
                  <td className="center"><Score m={m} /></td>
                  <td><TeamName teamId={m.away} highlight={clubId} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Panel>
  );
}
