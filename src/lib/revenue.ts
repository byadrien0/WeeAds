/** Share of advertiser spend paid out to the publisher, before the boost multiplier is applied. */
export const PUBLISHER_BASE_SHARE = 0.7

export function computePublisherEarningCents(costCents: number, boostMultiplier: number): number {
  return Math.round(costCents * PUBLISHER_BASE_SHARE * boostMultiplier)
}

export function computeCpmImpressionCostCents(bidAmountCents: number): number {
  // bidAmountCents is priced per 1000 impressions.
  return bidAmountCents / 1000
}
