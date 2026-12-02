// The five rivals: characters, not obstacles. Each has a riding trait the
// atlas names a counter for, a kit colour the renderer dresses them in, and
// a pace profile the AI spends differently on each kind of ground.

export const PLAYER = {
  id: 'you', name: 'YOU', epithet: 'THE NEW NAME ON THE BOARD',
  trait: 'allround', kit: '#d43a2f', kitDark: '#7e1f18', skin: '#c98d64',
  line: 'Nobody here knows your name yet. By the valley, they will.',
};

export const RIVALS = [
  {
    id: 'voss', name: 'MARA \u2018THE ANVIL\u2019 VOSS', short: 'VOSS',
    trait: 'blocker', kit: '#2e2a26', kitDark: '#131110', skin: '#e8b98f',
    line: 'Holds the inside line and makes you ask for it.',
    counter: 'Shoulder-check her at a berm, where her weight can\u2019t answer.',
    pace: { steep: 0.99, flat: 1.03, rock: 1.02, air: 0.98 },
  },
  {
    id: 'feather', name: 'JULES \u2018FEATHER\u2019 OKONKWO', short: 'FEATHER',
    trait: 'trickster', kit: '#f2b234', kitDark: '#9a6d14', skin: '#6b4630',
    line: 'Would rather style a gap than win the split. Usually does both.',
    counter: 'His tricks are slow lines — pass him on the landing, not in the air.',
    pace: { steep: 0.97, flat: 0.99, rock: 0.94, air: 1.05 },
  },
  {
    id: 'glacier', name: 'PETRA \u2018GLACIER\u2019 LINDQVIST', short: 'GLACIER',
    trait: 'descender', kit: '#7fb7c9', kitDark: '#3d6a7d', skin: '#f0c8a8',
    line: 'Silent, tucked, and gone. The steep is her home address.',
    counter: 'She never fights for a line — take the inside early and make her brake.',
    pace: { steep: 1.05, flat: 0.97, rock: 1.0, air: 1.0 },
  },
  {
    id: 'tailwind', name: 'TOMAS \u2018TAILWIND\u2019 REYES', short: 'TAILWIND',
    trait: 'drafter', kit: '#3f9e4d', kitDark: '#1f5c2a', skin: '#a06a42',
    line: 'Sits on your wheel all the way down, then says goodbye at the line.',
    counter: 'Break his draft before the last straight — a trick\u2019s boost spends his.',
    pace: { steep: 1.0, flat: 1.05, rock: 0.98, air: 0.99 },
  },
  {
    id: 'roost', name: 'KOBA \u2018ROOST\u2019 TANAKA', short: 'ROOST',
    trait: 'rockhound', kit: '#8a4fb5', kitDark: '#4e2a6b', skin: '#d9a878',
    line: 'Treats a rock garden like a pump track. Roost for days.',
    counter: 'Don\u2019t follow his line through the rocks — his is only rideable by him.',
    pace: { steep: 0.98, flat: 0.98, rock: 1.07, air: 1.01 },
  },
];

export const FIELD_SIZE = 1 + RIVALS.length;
