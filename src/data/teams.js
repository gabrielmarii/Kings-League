// Clubes fictícios da liga. Cores: [primária, secundária].
export const TEAMS = [
  { id: 'reb', name: 'Rebeldes FC', short: 'REB', colors: ['#e63946', '#1d1d1d'], president: 'Duda Vasconcelos', stadium: 'Arena Coroa', budget: 4.2, rating: 78 },
  { id: 'tub', name: 'Tubarões do Asfalto', short: 'TUB', colors: ['#1f78ff', '#ffffff'], president: 'Caio Ferraz', stadium: 'Arena Coroa', budget: 3.8, rating: 76 },
  { id: 'cor', name: 'Coringas Unidos', short: 'COR', colors: ['#8e44ad', '#f5b700'], president: 'Lia Monteiro', stadium: 'Arena Coroa', budget: 3.5, rating: 74 },
  { id: 'fen', name: 'Fênix Real', short: 'FEN', colors: ['#ff7a00', '#2b2b2b'], president: 'Beto Quaresma', stadium: 'Arena Coroa', budget: 4.0, rating: 77 },
  { id: 'lob', name: 'Lobos da Várzea', short: 'LOB', colors: ['#6c757d', '#f1f1f1'], president: 'Nina Albuquerque', stadium: 'Arena Coroa', budget: 3.1, rating: 72 },
  { id: 'rai', name: 'Raio Club', short: 'RAI', colors: ['#f5e000', '#111111'], president: 'Teo Bragança', stadium: 'Arena Coroa', budget: 3.3, rating: 73 },
  { id: 'pir', name: 'Piratas da Laje', short: 'PIR', colors: ['#111111', '#e0e0e0'], president: 'Rafa Lins', stadium: 'Arena Coroa', budget: 2.9, rating: 71 },
  { id: 'dra', name: 'Dragões Urbanos', short: 'DRA', colors: ['#0b8a4a', '#e8d44d'], president: 'Gui Prates', stadium: 'Arena Coroa', budget: 3.6, rating: 75 },
  { id: 'gal', name: 'Galáticos da Quebrada', short: 'GAL', colors: ['#ffffff', '#c9a227'], president: 'Bia Kalil', stadium: 'Arena Coroa', budget: 4.5, rating: 79 },
  { id: 'viz', name: 'Vizinhança EC', short: 'VIZ', colors: ['#00b3b3', '#08363d'], president: 'Juca Siqueira', stadium: 'Arena Coroa', budget: 2.7, rating: 70 },
  { id: 'tro', name: 'Trovão Azul', short: 'TRO', colors: ['#2a3a8f', '#7fd1ff'], president: 'Mari Damasceno', stadium: 'Arena Coroa', budget: 3.2, rating: 73 },
  { id: 'esc', name: 'Escorpiões SC', short: 'ESC', colors: ['#7a1f1f', '#f2c14e'], president: 'Léo Andrade', stadium: 'Arena Coroa', budget: 3.0, rating: 72 },
];

export const teamById = (id) => TEAMS.find((t) => t.id === id);
