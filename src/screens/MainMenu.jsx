export default function MainMenu({ onNewGame, onContinue, hasSave }) {
  return (
    <div className="menu-screen">
      <div className="menu-card">
        <div className="menu-logo">
          <svg viewBox="0 0 32 32" width="64" height="64" aria-hidden="true">
            <path d="M6 22 L8 10 L13 16 L16 8 L19 16 L24 10 L26 22 Z" fill="#f5b700" />
            <rect x="6" y="23" width="20" height="3" rx="1" fill="#f5b700" />
          </svg>
          <h1>Kings Manager</h1>
          <p>Gestão de futebol 7 · Temporada 2027</p>
        </div>
        <nav className="menu-buttons">
          <button className="btn btn-primary btn-lg" onClick={onNewGame}>Novo jogo</button>
          <button className="btn btn-lg" onClick={onContinue} disabled={!hasSave}>Continuar</button>
          <button className="btn btn-lg" disabled title="Em breve">Carregar jogo</button>
          <button className="btn btn-lg" disabled title="Em breve">Opções</button>
        </nav>
        <footer className="menu-foot">v0.1 · protótipo de interface · dados fictícios</footer>
      </div>
    </div>
  );
}
