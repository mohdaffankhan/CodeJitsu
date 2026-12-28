/**
 * @param {number[]} prices
 * @return {number}
 */
function maxProfit(prices) {
    let lowest = prices[0], best = 0;
    for (const price of prices) {
        best = Math.max(best, price - lowest);
        lowest = Math.min(lowest, price);
    }
    return best;
}
