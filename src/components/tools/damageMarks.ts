import type { DamageType } from '../../types/game'
import type { Sprite } from '../PixelSprite'

/** What each kind of damage looks like, in Polaroids and in the catalog. */
export const DAMAGE_MARKS: Record<DamageType, Sprite> = {
  laser: {
    rows: [
      '........RR',
      '......RROR',
      '.....ROYR.',
      '...RROYR..',
      '..ROYOR...',
      '.ROYRR....',
      'ROYR......',
      'RRR.......',
    ],
    palette: { R: '#8f1d14', O: '#f2622e', Y: '#ffd66b' },
  },
  ice: {
    rows: [
      '....W.....',
      '.W.WCW..W.',
      '.CWCCCW.C.',
      '..CCBCCCC.',
      'WCCBBBCC..',
      '.CCCBCCCW.',
      '..C.CC.C..',
      '....C.....',
    ],
    palette: { W: '#ffffff', C: '#8fe3f5', B: '#3f9fc9' },
  },
  web: {
    rows: [
      'W...W...W.',
      '.W.WWW.W..',
      '..W.W.W...',
      '.W.WWW.W..',
      'WWWWWWWWWW',
      '.W.WWW.W..',
      '..W.W.W...',
      'W...W...W.',
    ],
    palette: { W: '#f4f6fa' },
  },
  mechanical: {
    rows: [
      'KK.KK.KK..',
      'GKKGKKGKK.',
      '.GKKGKKGKK',
      '..........',
      '.KKKKKKKK.',
      '.KGGKKGGK.',
      '.KKKKKKKK.',
      '.KGGKKGGK.',
    ],
    palette: { K: '#1d1b1c', G: '#6d6a70' },
  },
}
