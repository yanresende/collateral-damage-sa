import { useBulletinSlip } from '../../store/bulletinSlip'
import { selectAiredBulletin, selectTicker, useGameStore } from '../../store/gameStore'
import { box, px } from '../office'
import { OfficeSprite, OfficeText } from '../OfficeSprite'

/** Live TV: calm until the bulletin of the day, which a click brings back to the desk. */
export function CrtTv() {
  const bulletin = useGameStore(selectAiredBulletin)
  const bringBack = useBulletinSlip((state) => state.bringBack)
  const ticker = useGameStore(selectTicker)

  return (
    <>
      <OfficeSprite id="tv_aparelho" />
      <OfficeSprite id="tv_imagem" />
      <div className="absolute z-[21]">
        <OfficeText
          x={894}
          y={126}
          width={102}
          size={22}
          font="display"
          color="#fff"
          className={`text-center ${bulletin ? 'office-blink' : ''}`}
        >
          {bulletin ? 'PLANTÃO' : 'AO VIVO'}
        </OfficeText>
        {bulletin && (
          <button
            type="button"
            aria-label={`Plantão: ${bulletin.headline}`}
            onClick={bringBack}
            className="bg-[#101830]/85 text-left font-display text-[#ffe9a0] hover:bg-[#101830]/95"
            style={{
              ...box(894, 162, 336, 136),
              padding: `${px(6)} ${px(10)}`,
              fontSize: px(27),
              lineHeight: px(26),
            }}
          >
            {bulletin.headline}
          </button>
        )}
        <p
          className="overflow-clip whitespace-nowrap font-terminal text-[#201608]"
          style={{ ...box(893, 315, 340, 28), fontSize: px(25), lineHeight: px(28) }}
          aria-live="off"
        >
          <span
            key={ticker}
            className="tv-crawl inline-block"
            // Longer headlines crawl longer, at the same speed.
            style={{ animationDuration: `${6 + ticker.length * 0.16}s` }}
          >
            {ticker}
          </span>
        </p>
        <OfficeText x={882} y={374} size={22} font="display" color="#d8d0c0">
          METRO TV
        </OfficeText>
      </div>
    </>
  )
}
