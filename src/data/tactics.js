// Formações do futebol 7 (goleiro + 6 na linha).
// Coordenadas em % do campo: x (0 esquerda → 100 direita), y (0 ataque → 100 defesa).
export const FORMATIONS = {
  '2-3-1': [
    { slot: 'GOL', x: 50, y: 90 },
    { slot: 'ZAG', x: 32, y: 70 }, { slot: 'ZAG', x: 68, y: 70 },
    { slot: 'ALA', x: 16, y: 46 }, { slot: 'VOL', x: 50, y: 50 }, { slot: 'ALA', x: 84, y: 46 },
    { slot: 'ATA', x: 50, y: 20 },
  ],
  '3-2-1': [
    { slot: 'GOL', x: 50, y: 90 },
    { slot: 'ZAG', x: 22, y: 70 }, { slot: 'ZAG', x: 50, y: 73 }, { slot: 'ZAG', x: 78, y: 70 },
    { slot: 'MEI', x: 34, y: 46 }, { slot: 'MEI', x: 66, y: 46 },
    { slot: 'ATA', x: 50, y: 20 },
  ],
  '2-2-2': [
    { slot: 'GOL', x: 50, y: 90 },
    { slot: 'ZAG', x: 32, y: 70 }, { slot: 'ZAG', x: 68, y: 70 },
    { slot: 'VOL', x: 32, y: 48 }, { slot: 'MEI', x: 68, y: 48 },
    { slot: 'ATA', x: 32, y: 22 }, { slot: 'ATA', x: 68, y: 22 },
  ],
  '3-1-2': [
    { slot: 'GOL', x: 50, y: 90 },
    { slot: 'ZAG', x: 22, y: 70 }, { slot: 'ZAG', x: 50, y: 73 }, { slot: 'ZAG', x: 78, y: 70 },
    { slot: 'MEI', x: 50, y: 46 },
    { slot: 'ATA', x: 32, y: 22 }, { slot: 'ATA', x: 68, y: 22 },
  ],
  '1-3-2': [
    { slot: 'GOL', x: 50, y: 90 },
    { slot: 'ZAG', x: 50, y: 72 },
    { slot: 'ALA', x: 18, y: 48 }, { slot: 'MEI', x: 50, y: 50 }, { slot: 'ALA', x: 82, y: 48 },
    { slot: 'ATA', x: 32, y: 22 }, { slot: 'ATA', x: 68, y: 22 },
  ],
};

export const MENTALITY = ['Muito defensiva', 'Defensiva', 'Equilibrada', 'Ofensiva', 'Tudo ao ataque'];
export const PRESSING = ['Baixa', 'Média', 'Alta'];
export const TEMPO = ['Cadenciado', 'Normal', 'Rápido'];

// Cartas secretas: cada clube escolhe uma antes do jogo.
export const SECRET_CARDS = [
  { id: 'penalti', name: 'Pênalti extra', desc: 'Ganha um pênalti para cobrar na hora que quiser.' },
  { id: 'gol-dobro', name: 'Gol em dobro', desc: 'Por 2 minutos, cada gol do seu time vale dois.' },
  { id: 'expulsao', name: 'Expulsão temporária', desc: 'Um jogador rival fica 2 minutos fora de campo.' },
  { id: 'roubo', name: 'Roubo de carta', desc: 'Anula a carta secreta escolhida pelo adversário.' },
  { id: 'shootout', name: 'Shootout', desc: 'Ganha um shootout (mano a mano com o goleiro).' },
];

// Monta a escalação inicial: melhor jogador de cada posição para cada vaga.
export function autoLineup(formation, squad) {
  const free = [...squad].sort((a, b) => b.overall - a.overall);
  const groupOf = { GOL: ['GOL'], ZAG: ['ZAG', 'ALA', 'VOL'], ALA: ['ALA', 'ZAG', 'MEI'], VOL: ['VOL', 'MEI', 'ZAG'], MEI: ['MEI', 'VOL', 'ATA'], ATA: ['ATA', 'MEI'] };
  return FORMATIONS[formation].map(({ slot }) => {
    const prefs = groupOf[slot];
    let idx = -1;
    for (const p of prefs) {
      idx = free.findIndex((pl) => pl.pos === p);
      if (idx >= 0) break;
    }
    if (idx < 0) idx = free.findIndex((pl) => pl.pos !== 'GOL');
    return free.splice(idx, 1)[0].id;
  });
}

// Quais posições se encaixam bem em cada vaga do campo.
const FIT = {
  GOL: ['GOL'],
  ZAG: ['ZAG'],
  ALA: ['ALA'],
  VOL: ['VOL', 'MEI'],
  MEI: ['MEI', 'VOL'],
  ATA: ['ATA'],
};
const PARTIAL = { ZAG: ['ALA', 'VOL'], ALA: ['ZAG', 'MEI'], VOL: ['ZAG'], MEI: ['ATA', 'ALA'], ATA: ['MEI'] };

export function fitOf(slot, pos) {
  if (FIT[slot].includes(pos)) return 'good';
  if (PARTIAL[slot]?.includes(pos)) return 'partial';
  return 'bad';
}

export const FIT_FACTOR = { good: 1, partial: 0.92, bad: 0.75 };
