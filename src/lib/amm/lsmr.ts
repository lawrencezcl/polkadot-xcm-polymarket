// LMSR (Logarithmic Market Scoring Rule) Implementation
// Based on the Hanson LMSR formula for automated market making

export interface LSMRParams {
  b: number; // Liquidity parameter
  outcomeCount: number;
  initialShares?: number[];
}

export class LSMRMarketMaker {
  private b: number;
  private shares: number[];

  constructor(params: LSMRParams) {
    this.b = params.b;
    this.shares = params.initialShares || new Array(params.outcomeCount).fill(0);
  }

  // Calculate the cost function
  private costFunction(shares: number[]): number {
    const expSum = shares.reduce((sum, q) => sum + Math.exp(q / this.b), 0);
    return this.b * Math.log(expSum);
  }

  // Get current price for an outcome
  getPrice(outcome: number): number {
    const expSum = this.shares.reduce((sum, q) => sum + Math.exp(q / this.b), 0);
    return Math.exp(this.shares[outcome] / this.b) / expSum;
  }

  // Get all current prices
  getAllPrices(): number[] {
    return this.shares.map((_, i) => this.getPrice(i));
  }

  // Calculate cost to buy shares
  getCostToBuy(outcome: number, amount: number): number {
    const currentShares = [...this.shares];
    const newShares = [...this.shares];
    newShares[outcome] += amount;
    
    return this.costFunction(newShares) - this.costFunction(currentShares);
  }

  // Calculate payout from selling shares
  getPayoutFromSell(outcome: number, amount: number): number {
    const currentShares = [...this.shares];
    const newShares = [...this.shares];
    newShares[outcome] -= amount;
    
    return this.costFunction(currentShares) - this.costFunction(newShares);
  }

  // Execute a buy transaction
  buy(outcome: number, amount: number): number {
    const cost = this.getCostToBuy(outcome, amount);
    this.shares[outcome] += amount;
    return cost;
  }

  // Execute a sell transaction
  sell(outcome: number, amount: number): number {
    const payout = this.getPayoutFromSell(outcome, amount);
    this.shares[outcome] -= amount;
    return payout;
  }

  // Get current shares
  getShares(): number[] {
    return [...this.shares];
  }

  // Calculate market depth (how much liquidity at different price levels)
  getMarketDepth(outcome: number, steps: number = 10): Array<{ price: number; amount: number }> {
    const depth: Array<{ price: number; amount: number }> = [];
    const basePrice = this.getPrice(outcome);
    
    for (let i = 1; i <= steps; i++) {
      const amount = i * 10; // Incremental amounts
      const cost = this.getCostToBuy(outcome, amount);
      const avgPrice = cost / amount;
      depth.push({ price: avgPrice, amount });
    }
    
    return depth;
  }

  // Calculate implied probabilities
  getImpliedProbabilities(): number[] {
    return this.getAllPrices();
  }
}

// Create a market maker for a given market
export function createMarketMaker(outcomeCount: number, liquidityParam: number = 100): LSMRMarketMaker {
  return new LSMRMarketMaker({
    b: liquidityParam,
    outcomeCount,
    initialShares: new Array(outcomeCount).fill(0)
  });
}

// Calculate optimal liquidity parameter based on desired spread
export function calculateLiquidityParameter(
  outcomeCount: number,
  targetSpread: number
): number {
  // Simplified heuristic: higher liquidity parameter = lower spread
  return (outcomeCount * 50) / targetSpread;
}
