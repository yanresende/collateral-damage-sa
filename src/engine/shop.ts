import { economy, shopItems } from '../data'
import type { GameDay, ShopItem, ShopItemId } from '../types/game'
import { getDueExpenses } from './economy'

/** The first days are played with nothing, so that the first purchase is felt. */
export const isShopOpen = (day: GameDay): boolean => day >= economy.shopOpensOnDay

export function canBuy(item: ShopItem, balance: number, ownedItems: ShopItemId[]): boolean {
  return !ownedItems.includes(item.id) && item.price <= balance
}

export function getShopItem(id: ShopItemId): ShopItem {
  const item = shopItems.find((candidate) => candidate.id === id)
  if (!item) throw new Error(`Unknown shop item: ${id}`)
  return item
}

/** Tomorrow's bills, as far as the player can know: new ones, requests from home and the ones the story brings stay out. */
export function getExpectedBills(day: GameDay): number {
  return getDueExpenses(day + 1)
    .filter(({ fromDay = 1, onDay }) => fromDay <= day && onDay === undefined)
    .reduce((total, { amount }) => total + amount, 0)
}
