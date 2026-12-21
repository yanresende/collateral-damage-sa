import { shopItems } from '../../data'
import { canBuy, getExpectedBills } from '../../engine/shop'
import { useGameStore } from '../../store/gameStore'
import type { ShopItem } from '../../types/game'
import { formatMoney } from '../format'
import { getSpriteUrl } from '../office'
import { PrimaryButton } from '../PrimaryButton'
import { PaperDrop } from './PaperDrop'

function ShopCard({ item }: { item: ShopItem }) {
  const balance = useGameStore((state) => state.balance)
  const ownedItems = useGameStore((state) => state.ownedItems)
  const buyItem = useGameStore((state) => state.buyItem)
  const isOwned = ownedItems.includes(item.id)

  return (
    <li className="flex flex-col border-[0.125rem] border-paper-dark bg-white/30 p-2.5">
      <div className="flex gap-3">
        <img
          src={getSpriteUrl(`loja/${item.id}.png`)}
          alt=""
          draggable={false}
          className="h-[3.67rem] w-[6rem] shrink-0"
        />
        <div className="flex-1">
          <h2 className="font-display text-2xl leading-none">{item.name}</h2>
          <p className="mt-1 text-base leading-[1.05] text-page-label">{item.tagline}</p>
        </div>
      </div>
      <p className="mt-2 flex-1 text-lg leading-[1.1]">{item.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-pixel text-base leading-none">{formatMoney(item.price)}</span>
        {isOwned ? (
          <span className="py-3 font-pixel text-xs leading-none text-approved">COMPRADO</span>
        ) : canBuy(item, balance, ownedItems) ? (
          <button
            type="button"
            aria-label={`Comprar ${item.name}`}
            data-sound="none"
            onClick={() => buyItem(item.id)}
            className="bg-approved px-4 py-3 font-pixel text-xs leading-none text-white bevel-out hover:brightness-125 active:bevel-in"
          >
            COMPRAR
          </button>
        ) : (
          <span className="py-2 text-xl leading-none text-denied">
            Faltam {formatMoney(item.price - balance)}
          </span>
        )}
      </div>
    </li>
  )
}

/** Office supplies, between the bills of one day and the newspaper of the next. */
export function ShopScreen() {
  const day = useGameStore((state) => state.day)
  const balance = useGameStore((state) => state.balance)
  const ownedItems = useGameStore((state) => state.ownedItems)
  const leaveShop = useGameStore((state) => state.leaveShop)
  const bills = getExpectedBills(day)
  const isRisky = ownedItems.length > 0 && balance < bills

  return (
    <main className="flex h-full items-center justify-center bg-wood wood-grain">
      <PaperDrop>
        <article className="w-[76rem] bg-paper p-6 text-ink paper-shadow">
          <header className="flex items-end justify-between border-b-[0.1875rem] border-ink pb-4">
            <h1 className="font-pixel text-base leading-none">MATERIAL DE ESCRITÓRIO</h1>
            <p className="text-xl leading-none">A empresa não reembolsa.</p>
          </header>
          {/* Seven items and the till fill two rows of four. */}
          <ul className="mt-4 grid grid-cols-4 gap-3">
            {shopItems.map((item) => (
              <ShopCard key={item.id} item={item} />
            ))}
            <li className="flex flex-col justify-between gap-3 p-1">
              <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-2xl leading-tight">
                <dt>Seu saldo</dt>
                <dd className="font-bold">{formatMoney(balance)}</dd>
                <dt>Contas de amanhã</dt>
                <dd className="text-denied">{formatMoney(-bills)}</dd>
              </dl>
              {isRisky && (
                <p role="status" className="bg-[#f2b8ae] p-2.5 text-lg leading-[1.1]">
                  Seu saldo não cobre as contas de amanhã. Se o dia render pouco, você será despejado.
                </p>
              )}
              <PrimaryButton onClick={leaveShop}>PRÓXIMO DIA</PrimaryButton>
            </li>
          </ul>
        </article>
      </PaperDrop>
    </main>
  )
}
