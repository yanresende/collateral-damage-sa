import type { Sprite } from '../PixelSprite'

/** Scenery of the story photos: the pole, the cousin and the props of Valdir, and the banner of Seu Zé. */

/** Letters of 3x5, only the ones his photos need. */
const LETTERS: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['###', '#..', '#..', '#..', '###'],
  E: ['###', '#..', '##.', '#..', '###'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  Q: ['###', '#.#', '#.#', '###', '..#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  ' ': ['...', '...', '...', '...', '...'],
}

/** A line of text, with a margin of one pixel filled by `paper`. */
function write(text: string, paper = '.'): string[] {
  const rows = [0, 1, 2, 3, 4].map((row) => [...text].map((letter) => LETTERS[letter][row]).join('.'))
  const edge = '.'.repeat(rows[0].length)
  return [edge, ...rows, edge].map((row) => `.${row}.`.replaceAll('.', paper))
}

const POLE_HEIGHT = 34
const POLE_PALETTE = { L: '#ffe9a0', K: '#24262b', P: '#8d9097', D: '#5c5f66', Y: '#f0c22e' }

/** The pole he hit on day 2. The top leans `lean` pixels to the left. */
function pole(lean: number): Sprite {
  const width = lean + 5
  const rows = Array.from({ length: POLE_HEIGHT }, (_, row) => {
    const left = Math.round((lean * row) / (POLE_HEIGHT - 1))
    const isStriped = row > 21 && row < 31
    const slice = row === 0 ? 'KKKKK' : row < 3 ? 'KLLLK' : isStriped && row % 4 < 2 ? '.YYY.' : isStriped ? '.KKK.' : '.PPD.'
    return ('.'.repeat(left) + slice).padEnd(width, '.')
  })
  return { rows, palette: POLE_PALETTE }
}

/** The same pole, at last lying across the roof of the car. */
function fallenPole(): Sprite {
  const width = 34
  const height = 15
  const grid = Array.from({ length: height }, () => Array<string>(width).fill('.'))
  for (let x = 0; x < width; x++) {
    const top = Math.round((x * (height - 5)) / (width - 1))
    const isStriped = x > 21 && x < 31
    const paint = x < 4 ? 'KLK' : isStriped ? (x % 4 < 2 ? 'YYY' : 'KKK') : 'PPD'
    ;[...paint].forEach((color, step) => (grid[top + 1 + step][x] = color))
  }
  return { rows: grid.map((row) => row.join('')), palette: POLE_PALETTE }
}

const VALTER = { G: '#4f8a6a', D: '#2f5f48', S: '#d9a577', N: '#a8744c', H: '#7a4a26', K: '#17151a', W: '#fbf6e8' }

export const TRAMBIQUE_MARKS = {
  'pole-straight': pole(0),
  'pole-leaning': pole(3),
  'pole-tilted': pole(6),
  'pole-bent': pole(10),
  'pole-fallen': fallenPole(),
  'valter-hand': {
    rows: [
      'GDGG......',
      'GDGG.SSSS.',
      'GDGGSSSSSS',
      'DDDDSSSNNN',
      'GDGGSSSSS.',
      'GDGG.SSNN.',
      'GDGG..SSS.',
    ],
    palette: VALTER,
  },
  'valter-foot': {
    rows: [
      '..GDGG..',
      '..GDGG..',
      '..DDDD..',
      '...SSS..',
      '...SSS..',
      '..SSSS..',
      '.SRSSSS.',
      'SSSRSSS.',
      'BBBBBBBB',
    ],
    palette: { ...VALTER, R: '#d8432f', B: '#2f6fb0' },
  },
  'valter-peek': {
    rows: [
      '..HHHHHHH..',
      '.HHHHHHHHH.',
      '.HSSSSSSSH.',
      '.KKKKSKKKK.',
      '.SKKSSSKKS.',
      '.SSSSNSSSS.',
      '..SSHHHSS..',
      '..SSWWWSS..',
      '...SHHHS...',
      '..GGSSSGG..',
      '.GDGGDGGDG.',
      'GGDGGDGGDGG',
      'DDDDDDDDDDD',
    ],
    palette: VALTER,
  },
  'studio-lamp': {
    rows: [
      'KKKKKKK..',
      'KYYYYKDK.',
      'KYWWYKDDK',
      'KYWWYKDDK',
      'KYYYYKDK.',
      'KKKKKKK..',
      '....K....',
      '....K....',
      '....K....',
      '...KKK...',
      '..K.K.K..',
      '.K..K..K.',
    ],
    palette: { K: '#24262b', D: '#5c5f66', Y: '#ffd95e', W: '#fffbe0' },
  },
  'sticky-note': {
    rows: [
      'YYYYYYYYY',
      'YKKKYKKYY',
      'YYYYYYYYY',
      'YKKYKKKKY',
      'YYYYYYYYY',
      'YKKKKYYYY',
      'YYYYYYYDD',
      'YYYYYYYD.',
    ],
    palette: { Y: '#ffe95e', K: '#4a3a28', D: '#c9a92e' },
  },
  'striped-sheet': {
    rows: [
      'WWWWWWWWWWW',
      'KKKKKKKKKKK',
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'KKKKKKKKKKK',
      'WWWWWWWWWWW',
      'WWWWWWWWWWW',
      'KKKKKKKKKKK',
      'WWWWWWWRRRW',
      'WWW.WWWWWWW',
      'KK...KKK.KK',
    ],
    palette: { W: '#ece8dc', K: '#2b2d36', R: '#b0261e' },
  },
  'styrofoam-ice': {
    rows: [
      '......WW..........',
      '..WW..WWG.....WW..',
      '..WWG.WSWG....WWG.',
      '..WSG.WWWG.WW.WSG.',
      '.WWWG.WWSG.WWGWWG.',
      '.WSWGWWWWGWWSGWWWG',
      '.WWWGWSWWGWWWGWSWG',
      'WWWSGWWWSGWSWGWWWG',
      'WSWWGWWWWGWWWGWWSG',
      'GGGGGGGGGGGGGGGGGG',
    ],
    palette: { W: '#fbfcfd', S: '#cfd6da', G: '#b4bec4' },
  },
  'ice-bag': {
    rows: [
      '...BB....',
      '..CCCC...',
      '.CWCCWCC.',
      'CCCWCCCWC',
      'CRRRRRRRC',
      'CRWRWWRRC',
      'CRRRRRRRC',
      'CWCCWCCCC',
      '.CCCCCWC.',
    ],
    palette: { B: '#2f6fb0', C: '#bfe6f2', W: '#ffffff', R: '#d8432f' },
  },
  'marker-writing': {
    rows: [...write('VALTER ').map((row) => row.padEnd(37, '.')), ...write('MAIS AQUI')],
    palette: { '#': '#e6ff3b' },
  },
  'paprika-rust': {
    rows: [
      '...OO..R...O....',
      '.OORROOORROOR...',
      'OORRROROORRROOO.',
      '.ROORROOROORRORO',
      'OORROOORRROOROO.',
      '.OOORROROORROR..',
      '..O.OOORROO.O...',
      '.O....OO...O..O.',
    ],
    palette: { O: '#e2662a', R: '#b5341c' },
  },
  'paprika-jar': {
    rows: [
      '.......KGGGGGG',
      '.....O.KGRRRRG',
      '...OOROKGWWWRG',
      '.OOROOOKGWRWRG',
      'OROOROOKGRRRRG',
      '.......KGGGGGG',
    ],
    palette: { K: '#24262b', G: '#cfe3e8', R: '#c8421f', W: '#fbf6e8', O: '#e2662a' },
  },
  'zero-km-sticker': { rows: write('0 KM', 'W'), palette: { W: '#fffdf2', '#': '#c8221c' } },
  'new-stand-banner': { rows: write('BANCA NOVA', 'W'), palette: { W: '#f6f1df', '#': '#2f7d3a' } },
  'plumb-line': {
    rows: [
      'KKKK......',
      '.S........',
      '.S........',
      '..S.......',
      '..S.......',
      '..S.......',
      '...S......',
      '...S......',
      '...S......',
      '....S.....',
      '....S.....',
      '...YYY....',
      '...YYYY...',
      '....YYY...',
      '.....Y....',
    ],
    palette: { K: '#5a3a26', S: '#f4f6fa', Y: '#d9a441' },
  },
} satisfies Record<string, Sprite>
