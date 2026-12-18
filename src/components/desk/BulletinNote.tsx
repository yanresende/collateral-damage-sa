import { bulletinsData } from '../../data'
import type { Bulletin } from '../../types/game'
import { px } from '../office'

/** The boss's note about the TV bulletin. */
export function BulletinNote({ bulletin, onClose }: { bulletin: Bulletin; onClose: () => void }) {
  return (
    <article
      className="relative border-outline bg-[#f4e7a8] text-page-ink"
      style={{
        width: px(560),
        borderWidth: px(4),
        padding: `${px(14)} ${px(20)}`,
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
        fontSize: px(26),
        lineHeight: px(26),
      }}
      aria-label={bulletinsData.noteTitle}
    >
      <h2
        className="border-page-red font-display text-page-red"
        style={{ borderBottomWidth: px(4), paddingBottom: px(6), fontSize: px(38), lineHeight: 1 }}
      >
        {bulletinsData.noteTitle}
      </h2>
      <p className="font-display" style={{ marginTop: px(12), fontSize: px(30), lineHeight: px(28) }}>
        {bulletin.headline}
      </p>
      <p style={{ marginTop: px(8) }}>{bulletin.body}</p>
      <p className="font-display text-page-red" style={{ marginTop: px(12), fontSize: px(30), lineHeight: px(28) }}>
        {bulletin.change}
      </p>
      <p style={{ marginTop: px(8) }}>{bulletinsData.noteFooter}</p>
      <p className="text-right" style={{ marginTop: px(6) }}>
        Sr. Vance
      </p>
      <button
        type="button"
        aria-label="Guardar o bilhete"
        onClick={onClose}
        className="absolute font-display text-page-red hover:brightness-125"
        style={{ top: px(10), right: px(16), fontSize: px(36), lineHeight: 1 }}
      >
        X
      </button>
    </article>
  )
}
