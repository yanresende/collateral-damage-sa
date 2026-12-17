/** 14500 -> "$14.500" */
export function formatMoney(amount: number): string {
  const digits = Math.abs(amount)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, '.')
  return `${amount < 0 ? '-' : ''}$${digits}`
}

/** "1994-03-12" -> "12/03/1994" */
export function formatDate(isoDate: string): string {
  return isoDate.split('-').reverse().join('/')
}
