import { getPiece } from '../office'

/** Where each thing is kept on the counter, in design pixels. Matches `scripts/draw_counter.py`. */
const onShelf = (index: number) => ({ x: 5 + index * 99, y: 936, width: 98, height: 120 })

export const PLACES = {
  map: { x: 15, y: 765, width: 117, height: 150 },
  transcript: { x: 141, y: 765, width: 129, height: 150 },
  manual: { x: 279, y: 765, width: 117, height: 150 },
  intercom: onShelf(0),
  coffee: onShelf(1),
  magnifier: onShelf(2),
  catalog: onShelf(3),
}

/** At the back of the desk, against the wall: the whole drawing can be clicked. */
export const BACK_PLACES = {
  archive: getPiece('arquivo'),
  price_table: getPiece('tabela'),
  phone: getPiece('telefone'),
  uv: getPiece('luz_uv'),
}
