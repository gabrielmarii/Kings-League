import { useEffect, useMemo, useState } from 'react';
import MainMenu from './screens/MainMenu.jsx';
import ClubSelect from './screens/ClubSelect.jsx';
import Home from './screens/Home.jsx';
import Squad from './screens/Squad.jsx';
import Lineup from './screens/Lineup.jsx';
import LeagueTable from './screens/LeagueTable.jsx';
import Fixtures from './screens/Fixtures.jsx';
import MatchDay from './screens/MatchDay.jsx';
import { teamById } from './data/teams.js';
import { squadOf } from './data/players.js';
import { autoLineup } from './data/tactics.js';
import { computeTable } from './data/season.js';
import { seasonState, simulateRound } from './engine/season.js';
import { Crest } from './components/ui.jsx';

const SAVE_KEY = 'kings-manager-save-v1';

const NAV = [
  { id: 'home', label: 'Início', icon: '⌂' },
  { id: 'squad', label: 'Elenco', icon: '☰' },
  { id: 'lineup', label: 'Escalação', icon: '◎' },
  { id: 'table', label: 'Classificação', icon: '▤' },
  { id: 'fixtures', label: 'Calendário', icon: '▦' },
  { id: 'transfers', label: 'Transferências', icon: '⇄', soon: true },
  { id: 'training', label: 'Treino', icon: '✦', soon: true },
  { id: 'finance', label: 'Finanças', icon: '$', soon: true },
];

function longDate(d) {
  const s = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function loadSave() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

function newTactics(clubId) {
  return { formation: '2-3-1', slots: autoLineup('2-3-1', squadOf(clubId)), mentality: 2, pressing: 1, tempo: 1, card: 'penalti' };
}

export default function App() {
  const [save, setSave] = useState(loadSave);
  const [screen, setScreen] = useState('menu');
  const [view, setView] = useState('home');
  const [toast, setToast] = useState(null);
  const [matchView, setMatchView] = useState(null); // { matchId, live }
  const played = save?.played;
  const season = useMemo(() => seasonState(played ?? {}), [played]);

  useEffect(() => {
    try {
      if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
      /* armazenamento indisponível: segue sem salvar */
    }
  }, [save]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  if (screen === 'menu') {
    return <MainMenu hasSave={!!save} onNewGame={() => setScreen('select')} onContinue={() => setScreen('game')} />;
  }

  if (screen === 'select') {
    return (
      <ClubSelect
        onBack={() => setScreen('menu')}
        onConfirm={(clubId, manager) => {
          setSave({ clubId, manager, tactics: newTactics(clubId), played: {} });
          setView('home');
          setScreen('game');
        }}
      />
    );
  }

  const { clubId, manager, tactics } = save;
  const club = teamById(clubId);
  const pos = computeTable(season.matches).findIndex((r) => r.teamId === clubId) + 1;
  const go = (v) => setView(v);
  const openMatch = (matchId) => { setMatchView({ matchId, live: false }); setView('match'); };

  // Botão Continuar: simula a rodada inteira e abre o jogo do seu clube.
  function advance() {
    if (view === 'match') return setView('home');
    if (!season.currentRound) return setToast('Fase regular encerrada! Os playoffs chegam em uma próxima etapa do jogo.');
    const results = simulateRound(season, clubId, tactics);
    setSave({ ...save, played: { ...(save.played ?? {}), ...results } });
    const mine = season.matches.find((m) => m.round === season.currentRound && (m.home === clubId || m.away === clubId));
    setMatchView({ matchId: mine.id, live: true });
    setView('match');
  }

  const setTactics = (t) => setSave({ ...save, tactics: t });

  return (
    <div className="shell" style={{ '--club': club.colors[0] }}>
      <aside className="sidebar">
        <div className="side-club">
          <Crest teamId={clubId} size={40} />
          <div>
            <strong>{club.name}</strong>
            <span className="muted">{pos}º na liga</span>
          </div>
        </div>
        <nav>
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${view === n.id ? 'active' : ''}`}
              disabled={n.soon}
              onClick={() => go(n.id)}
              title={n.soon ? 'Em breve' : n.label}
            >
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
              {n.soon && <span className="soon">em breve</span>}
            </button>
          ))}
        </nav>
        <button className="btn btn-ghost side-exit" onClick={() => setScreen('menu')}>Menu principal</button>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="crumbs">
            <span className="muted">Técnico</span> <strong>{manager}</strong>
          </div>
          <div className="topbar-right">
            <span className="date">
              {longDate(season.date)}
            </span>
            <button className="btn btn-primary btn-continue" onClick={advance}>
              {view === 'match' ? 'Voltar ao início ▶' : season.currentRound ? `Jogar ${season.currentRound}ª rodada ▶` : 'Continuar ▶'}
            </button>
          </div>
        </header>
        <main className="content">
          {view === 'home' && <Home clubId={clubId} manager={manager} go={go} season={season} onOpenMatch={openMatch} />}
          {view === 'squad' && <Squad clubId={clubId} lineupIds={tactics.slots} season={season} />}
          {view === 'lineup' && <Lineup clubId={clubId} tactics={tactics} setTactics={setTactics} />}
          {view === 'table' && <LeagueTable clubId={clubId} season={season} />}
          {view === 'fixtures' && <Fixtures clubId={clubId} season={season} onOpenMatch={openMatch} />}
          {view === 'match' && matchView && (
            <MatchDay
              key={matchView.matchId}
              season={season}
              matchId={matchView.matchId}
              clubId={clubId}
              live={matchView.live}
              onClose={() => go('home')}
              onTable={() => go('table')}
            />
          )}
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
