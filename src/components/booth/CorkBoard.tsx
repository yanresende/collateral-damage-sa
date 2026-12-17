import { getDayConfig } from '../../engine/economy'
import { useGameStore } from '../../store/gameStore'
import { formatDate } from '../format'
import { OfficeSprite, OfficeText } from '../OfficeSprite'

export function CorkBoard() {
  const day = useGameStore((state) => state.day)
  const clientCount = useGameStore((state) => state.cases.length)
  const { date, quota } = getDayConfig(day)

  return (
    <>
      <OfficeSprite id="mural" />
      <div className="absolute z-20 text-center">
        <OfficeText x={1332} y={137} width={150} size={23} font="display" color="#fff">
          HOJE
        </OfficeText>
        <OfficeText x={1323} y={172} width={168} size={70} font="display" color="#2a2018">
          {date.slice(-2)}
        </OfficeText>
        <OfficeText x={1323} y={245} width={168} size={24} color="#3a2e20">
          {formatDate(date)}
        </OfficeText>
      </div>
      <div className="absolute z-20">
        <OfficeText x={1524} y={160} width={180} size={28} leading={34} color="#3a3010">
          {clientCount} clientes na fila.
          <br />
          Cota: {quota} acertos.
        </OfficeText>
        <OfficeText x={1524} y={304} size={28} color="#3a3010">
          — Sr. Vance
        </OfficeText>
      </div>
    </>
  )
}
