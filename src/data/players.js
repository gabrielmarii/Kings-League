import { createRng, pick, between } from './rng.js';
import { TEAMS } from './teams.js';

const FIRST = ['Gabriel', 'Lucas', 'Matheus', 'Pedro', 'Rafael', 'Thiago', 'Bruno', 'Felipe', 'Gustavo', 'Vinícius', 'Caio', 'Diego', 'Igor', 'João', 'Kaique', 'Leandro', 'Murilo', 'Nathan', 'Otávio', 'Paulo', 'Renan', 'Samuel', 'Túlio', 'Wesley', 'Yuri', 'André', 'Danilo', 'Enzo', 'Heitor', 'Davi', 'Arthur', 'Ícaro', 'Luan', 'Ruan', 'Alisson', 'Everton'];
const LAST = ['Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nascimento', 'Lima', 'Araújo', 'Fernandes', 'Carvalho', 'Gomes', 'Martins', 'Rocha', 'Ribeiro', 'Barros', 'Freitas', 'Moura', 'Teixeira', 'Cardoso', 'Pinto', 'Duarte', 'Moreira', 'Cunha', 'Mendes', 'Batista', 'Campos', 'Vieira'];
const NICK = ['Bolt', 'Tanque', 'Mágico', 'Paredão', 'Foguete', 'Maestro', 'Muralha', 'Cria', 'Faísca', 'Chapéu', 'Rolinho', 'Trator'];

// Posições do futebol 7 da Kings League
export const POSITIONS = {
  GOL: { label: 'Goleiro', group: 'GOL' },
  ZAG: { label: 'Zagueiro', group: 'DEF' },
  ALA: { label: 'Ala', group: 'DEF' },
  VOL: { label: 'Volante', group: 'MEI' },
  MEI: { label: 'Meia', group: 'MEI' },
  ATA: { label: 'Atacante', group: 'ATA' },
};

// Elenco padrão: 10 jogadores de draft + 2 curingas (wildcards)
const SQUAD_TEMPLATE = ['GOL', 'GOL', 'ZAG', 'ZAG', 'ALA', 'ALA', 'VOL', 'MEI', 'MEI', 'ATA', 'ATA', 'ATA'];

const ATTRS = ['finalizacao', 'passe', 'drible', 'marcacao', 'fisico', 'velocidade', 'reflexo', 'posicionamento'];

function attrsFor(rng, pos, base) {
  const weights = {
    GOL: { reflexo: 8, posicionamento: 6, passe: 0, fisico: 0, finalizacao: -25, drible: -20, marcacao: -10, velocidade: -8 },
    ZAG: { marcacao: 8, fisico: 6, posicionamento: 4, finalizacao: -10, drible: -8, reflexo: -30 },
    ALA: { velocidade: 7, marcacao: 3, passe: 3, reflexo: -30 },
    VOL: { marcacao: 5, passe: 5, fisico: 3, reflexo: -30 },
    MEI: { passe: 8, drible: 6, finalizacao: 2, marcacao: -6, reflexo: -30 },
    ATA: { finalizacao: 9, drible: 5, velocidade: 4, marcacao: -12, reflexo: -30 },
  }[pos];
  const out = {};
  for (const a of ATTRS) {
    const v = base + (weights[a] ?? 0) + between(rng, -6, 6);
    out[a] = Math.max(20, Math.min(99, v));
  }
  return out;
}

function overallOf(pos, a) {
  const keys = {
    GOL: ['reflexo', 'reflexo', 'posicionamento', 'passe'],
    ZAG: ['marcacao', 'marcacao', 'fisico', 'posicionamento'],
    ALA: ['velocidade', 'marcacao', 'passe', 'fisico'],
    VOL: ['marcacao', 'passe', 'fisico', 'posicionamento'],
    MEI: ['passe', 'passe', 'drible', 'finalizacao'],
    ATA: ['finalizacao', 'finalizacao', 'drible', 'velocidade'],
  }[pos];
  return Math.round(keys.reduce((s, k) => s + a[k], 0) / keys.length);
}

function buildSquad(team, idx) {
  const rng = createRng(1000 + idx * 97);
  const used = new Set();
  const numbers = new Set([1, 12]);
  const shirt = () => {
    let n;
    do n = between(rng, 2, 99); while (numbers.has(n));
    numbers.add(n);
    return n;
  };
  return SQUAD_TEMPLATE.map((pos, i) => {
    let name;
    do {
      name = rng() < 0.12 ? pick(rng, NICK) : `${pick(rng, FIRST)} ${pick(rng, LAST)}`;
    } while (used.has(name));
    used.add(name);
    const wildcard = i >= 10;
    const base = team.rating + between(rng, -9, 5) + (wildcard ? 4 : 0);
    const attributes = attrsFor(rng, pos, base);
    const overall = overallOf(pos, attributes);
    return {
      id: `${team.id}-${i}`,
      teamId: team.id,
      number: i === 0 ? 1 : i === 1 ? 12 : shirt(),
      name,
      pos,
      age: between(rng, 18, 36),
      overall,
      attributes,
      morale: between(rng, 55, 99),
      fitness: between(rng, 70, 100),
      value: Math.round((overall - 50) * 18 + between(rng, 0, 120)), // em mil
      salary: Math.round((overall - 50) * 0.9 + between(rng, 2, 10)), // em mil/mês
      wildcard,
      goals: 0,
      assists: 0,
      mvp: 0,
    };
  });
}

export const PLAYERS = TEAMS.flatMap((t, i) => buildSquad(t, i));

export const squadOf = (teamId) => PLAYERS.filter((p) => p.teamId === teamId);

export const ATTR_LABELS = {
  finalizacao: 'Finalização',
  passe: 'Passe',
  drible: 'Drible',
  marcacao: 'Marcação',
  fisico: 'Físico',
  velocidade: 'Velocidade',
  reflexo: 'Reflexo',
  posicionamento: 'Posicionamento',
};
