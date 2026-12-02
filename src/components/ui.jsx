import { teamById } from '../data/teams.js';

export function Crest({ teamId, size = 22 }) {
  const t = teamById(teamId);
  const [c1, c2] = t.colors;
  return (
    <span
      className="crest"
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${c1} 0 55%, ${c2} 55% 100%)`, fontSize: size * 0.36 }}
      title={t.name}
    >
      <span style={{ color: c2 === '#ffffff' || c2 === '#f1f1f1' ? '#111' : '#fff' }}>{t.short[0]}</span>
    </span>
  );
}

export function TeamName({ teamId, short = false, highlight }) {
  const t = teamById(teamId);
  return (
    <span className={`team-name ${highlight === teamId ? 'mine' : ''}`}>
      <Crest teamId={teamId} size={18} />
      {short ? t.short : t.name}
    </span>
  );
}

export function Panel({ title, actions, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      {title && (
        <header className="panel-head">
          <h3>{title}</h3>
          {actions && <div className="panel-actions">{actions}</div>}
        </header>
      )}
      <div className="panel-body">{children}</div>
    </section>
  );
}

// Nota colorida estilo FM: quanto maior, mais verde.
export function Rating({ value }) {
  const cls = value >= 85 ? 'r-elite' : value >= 75 ? 'r-good' : value >= 65 ? 'r-ok' : 'r-low';
  return <span className={`rating ${cls}`}>{value}</span>;
}

export function Bar({ value, max = 100 }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const cls = value >= 85 ? 'r-elite' : value >= 75 ? 'r-good' : value >= 65 ? 'r-ok' : 'r-low';
  return (
    <span className="bar">
      <span className={`bar-fill ${cls}`} style={{ width: `${pct}%` }} />
    </span>
  );
}

export function Form({ list }) {
  return (
    <span className="form">
      {list.slice(-5).map((f, i) => (
        <span key={i} className={`form-chip f-${f}`} title={{ V: 'Vitória', VP: 'Vitória nos pênaltis', DP: 'Derrota nos pênaltis', D: 'Derrota' }[f]}>
          {f}
        </span>
      ))}
    </span>
  );
}

export function PosTag({ pos }) {
  return <span className={`pos pos-${pos}`}>{pos}</span>;
}

export const money = (k) => (k >= 1000 ? `R$ ${(k / 1000).toFixed(1).replace('.', ',')} mi` : `R$ ${k} mil`);
