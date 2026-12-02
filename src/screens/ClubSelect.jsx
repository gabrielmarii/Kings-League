import { useState } from 'react';
import { TEAMS } from '../data/teams.js';
import { squadOf } from '../data/players.js';
import { Crest, Rating, money } from '../components/ui.jsx';

export default function ClubSelect({ onBack, onConfirm }) {
  const [sel, setSel] = useState(TEAMS[0].id);
  const [manager, setManager] = useState('');
  const team = TEAMS.find((t) => t.id === sel);
  const squad = squadOf(sel);
  const stars = [...squad].sort((a, b) => b.overall - a.overall).slice(0, 3);

  return (
    <div className="select-screen">
      <header className="select-head">
        <button className="btn btn-ghost" onClick={onBack}>← Voltar</button>
        <h2>Escolha seu clube</h2>
        <span />
      </header>
      <div className="select-grid">
        <div className="club-list">
          {TEAMS.map((t) => (
            <button key={t.id} className={`club-item ${sel === t.id ? 'active' : ''}`} onClick={() => setSel(t.id)}>
              <Crest teamId={t.id} size={30} />
              <span className="club-item-name">{t.name}</span>
              <Rating value={t.rating} />
            </button>
          ))}
        </div>
        <div className="club-detail panel">
          <div className="club-hero" style={{ background: `linear-gradient(120deg, ${team.colors[0]}, ${team.colors[0]}55 60%, transparent)` }}>
            <Crest teamId={team.id} size={64} />
            <div>
              <h2>{team.name}</h2>
              <p>Presidente: {team.president}</p>
            </div>
          </div>
          <dl className="kv">
            <dt>Força do elenco</dt><dd><Rating value={team.rating} /></dd>
            <dt>Orçamento</dt><dd>{money(team.budget * 1000)}</dd>
            <dt>Expectativa da diretoria</dt>
            <dd>{team.rating >= 77 ? 'Brigar pelo título' : team.rating >= 74 ? 'Classificar para os playoffs' : 'Evitar as últimas posições'}</dd>
            <dt>Estádio</dt><dd>{team.stadium}</dd>
          </dl>
          <h4>Destaques</h4>
          <ul className="stars">
            {stars.map((p) => (
              <li key={p.id}><span className="pos-inline">{p.pos}</span> {p.name} <Rating value={p.overall} /></li>
            ))}
          </ul>
          <label className="field">
            <span>Nome do técnico</span>
            <input value={manager} onChange={(e) => setManager(e.target.value)} placeholder="Seu nome" maxLength={30} />
          </label>
          <button className="btn btn-primary btn-lg" onClick={() => onConfirm(sel, manager.trim() || 'Técnico')}>
            Assumir o {team.short}
          </button>
        </div>
      </div>
    </div>
  );
}
