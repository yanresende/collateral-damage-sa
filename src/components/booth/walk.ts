/** Seconds the client takes to come to the glass, and to go back to the door. */
export const ENTER_SECONDS = 0.8
export const LEAVE_SECONDS = 0.6

/** From the call until the client is at the glass. The one before, if any, leaves first. */
export const getArrivalSeconds = (caseIndex: number): number =>
  ENTER_SECONDS + (caseIndex > 0 ? LEAVE_SECONDS : 0)
