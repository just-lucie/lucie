export const canvas = { width: 1512, height: 974 }

export const palette = {
  paper: '#f4f0e2', ink: '#46332a', red: '#b91e29', navy: '#223f4f',
  wood: '#997553', woodTop: '#b28e69', tile: '#dfd3aa', grout: '#b8ab88', cream: '#f7f1df',
  frame: '#c4b27d', mirror: '#c1cccf', mirrorText: '#4c6570',
  mustard: '#a1a43e', olive: '#808848', machineLining: '#c0b69b',
  brass: '#e4c171', bulb: '#f2d99a', glass: '#8ea5ae',
  coffee: '#69432d', brewWave: '#e3be98', brewedPaper: '#d4a574', crema: '#b48549', ochre: '#d68e2b',
  sand: '#cbaa77', plum: '#2e233d', lavender: '#7c84b3',
  leaf: '#82915b', stem: '#788653', blue: '#9bbdd5',
  pink: '#e6afb2', peach: '#ebc9b9', yellow: '#e3dd82',
  flowerPink: '#cf969d', flowerPeach: '#d8ae9d', flowerBlue: '#83a8c3',
  flowerIvory: '#e6d9be', flowerIvoryFold: '#cab990',
  roseFold: '#b77f88', peachFold: '#c1937e', blueFold: '#6389a7',
  orchid: '#d0c575', orchidLight: '#dad59a', orchidCenter: '#9e9950',
  ivory: '#f4ebd7', highlight: '#fffaea',
} as const

type Placement = [x: number, y: number, scale: number, layer: number]
export const layout = {
  header: [0, 0, 1, 100],
  leftLight: [286, 141, 1, 20],
  rightLight: [1258, 142, 1, 21],
  shelf: [494, 308, 1, 10],
  ethiopia: [521, 198, 1, 11],
  colombia: [637, 198, 1, 12],
  brazil: [758, 198, 1, 13],
  sumatra: [872, 198, 1, 14],
  yunnan: [993, 198, 1, 15],
  mirror: [156.13, 410.42, 0.86, 30],
  hopper: [609, 342, 1, 33],
  machine: [562, 407, 1, 32],
  glass: [770, 629, 1, 34],
  tamper: [472, 620, 1, 34],
  flowers: [1135.1, 440.3, 0.9, 35],
  counterTop: [52, 710, 1, 29],
  counter: [52, 710, 1, 40],
  clothTop: [388, 728, 1, 29.5],
  cloth: [388, 728, 1, 41],
  start: [622, 803, 1, 42],
} satisfies Record<string, Placement>

export const machineLayout = {
  gauge: [235, 84, 1, 10],
  portafilter: [148, 126, 1, 11],
  wand: [404, 124, 1, 12],
} satisfies Record<string, Placement>

export const finish = {
  texture: 0.56,
  animationMs: 180,
  brewExit: { holdMs: 500, coverMs: 800 },
  brew: { beansMs: 620, primeMs: 400, arrivalMs: 320, fillMs: 4800, stopMs: 180 },
}
