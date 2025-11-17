import type { Order, Market } from '../../types';
import { xcmSimulator } from '../xcm/simulator';

// Simulated EIP-712 typed data for orders
export interface TypedOrderData {
  makerAmount: number;
  takerAmount: number;
  marketId: string;
  outcome: number;
  side: 'buy' | 'sell';
  nonce: number;
  expiry: number;
}

// Central Limit Order Book (CLOB) Implementation
export class OrderBook {
  private buyOrders: Map<string, Order[]> = new Map();
  private sellOrders: Map<string, Order[]> = new Map();
  private orderHistory: Map<string, Order> = new Map();
  private nonce: number = 0;

  // Create and sign an order
  createOrder(
    marketId: string,
    outcome: number,
    type: 'buy' | 'sell',
    price: number,
    amount: number
  ): Order {
    const typedData: TypedOrderData = {
      makerAmount: amount,
      takerAmount: amount * price,
      marketId,
      outcome,
      side: type,
      nonce: this.nonce++,
      expiry: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    };

    // Simulate EIP-712 signature
    const signature = this.signTypedData(typedData);

    const order: Order = {
      id: `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      marketId,
      outcome,
      type,
      price,
      amount,
      status: 'signed',
      timestamp: Date.now(),
      signature
    };

    this.orderHistory.set(order.id, order);
    return order;
  }

  // Submit order to the book
  async submitOrder(order: Order): Promise<void> {
    // Update status to open
    order.status = 'open';
    this.orderHistory.set(order.id, order);

    // Add to appropriate order book
    const book = order.type === 'buy' ? this.buyOrders : this.sellOrders;
    const key = `${order.marketId}-${order.outcome}`;
    
    if (!book.has(key)) {
      book.set(key, []);
    }
    
    const orders = book.get(key)!;
    orders.push(order);
    
    // Sort by price-time priority
    orders.sort((a, b) => {
      if (order.type === 'buy') {
        // Buy orders: highest price first
        if (b.price !== a.price) return b.price - a.price;
      } else {
        // Sell orders: lowest price first
        if (a.price !== b.price) return a.price - b.price;
      }
      // Time priority
      return a.timestamp - b.timestamp;
    });

    book.set(key, orders);

    // Try to match orders
    await this.matchOrders(order.marketId, order.outcome);
  }

  // Match buy and sell orders
  private async matchOrders(marketId: string, outcome: number): Promise<void> {
    const key = `${marketId}-${outcome}`;
    const buyOrders = this.buyOrders.get(key) || [];
    const sellOrders = this.sellOrders.get(key) || [];

    while (buyOrders.length > 0 && sellOrders.length > 0) {
      const topBuy = buyOrders[0];
      const topSell = sellOrders[0];

      // Check if orders can match
      if (topBuy.price < topSell.price) {
        break; // No match possible
      }

      // Calculate matched amount and price
      const matchedAmount = Math.min(topBuy.amount, topSell.amount);
      const matchedPrice = (topBuy.price + topSell.price) / 2; // Mid-price

      // Execute cross-chain settlement
      await this.executeSettlement(topBuy, topSell, matchedAmount, matchedPrice);

      // Update or remove orders
      topBuy.amount -= matchedAmount;
      topSell.amount -= matchedAmount;

      if (topBuy.amount <= 0) {
        buyOrders.shift();
      }
      if (topSell.amount <= 0) {
        sellOrders.shift();
      }
    }

    this.buyOrders.set(key, buyOrders);
    this.sellOrders.set(key, sellOrders);
  }

  // Execute settlement via XCM
  private async executeSettlement(
    buyOrder: Order,
    sellOrder: Order,
    amount: number,
    price: number
  ): Promise<void> {
    // Update order statuses to mined
    buyOrder.status = 'mined';
    sellOrder.status = 'mined';
    this.orderHistory.set(buyOrder.id, buyOrder);
    this.orderHistory.set(sellOrder.id, sellOrder);

    // Step 1: Initiate asset transfer for collateral
    await xcmSimulator.initiateAssetTransfer(
      'USDT',
      amount * price,
      'trading',
      'settlement'
    );

    // Step 2: Execute settlement contract
    await xcmSimulator.executeRemoteTransact(
      'trading',
      'settlement',
      'exchange.settle',
      {
        buyOrderId: buyOrder.id,
        sellOrderId: sellOrder.id,
        amount,
        price
      }
    );

    // Step 3: Mint/transfer outcome tokens
    await xcmSimulator.executeRemoteTransact(
      'settlement',
      'outcome',
      'conditionalTokens.transfer',
      {
        from: sellOrder.id,
        to: buyOrder.id,
        outcome: buyOrder.outcome,
        amount
      }
    );

    // Simulate confirmation delay
    await this.delay(1500);

    // Update order statuses to confirmed
    buyOrder.status = 'confirmed';
    sellOrder.status = 'confirmed';
    this.orderHistory.set(buyOrder.id, buyOrder);
    this.orderHistory.set(sellOrder.id, sellOrder);
  }

  // Cancel an order
  async cancelOrder(orderId: string): Promise<void> {
    const order = this.orderHistory.get(orderId);
    if (!order || order.status !== 'open') {
      throw new Error('Order cannot be cancelled');
    }

    order.status = 'cancelled';
    this.orderHistory.set(orderId, order);

    // Remove from order book
    const book = order.type === 'buy' ? this.buyOrders : this.sellOrders;
    const key = `${order.marketId}-${order.outcome}`;
    const orders = book.get(key) || [];
    const filtered = orders.filter(o => o.id !== orderId);
    book.set(key, filtered);
  }

  // Get order book depth
  getOrderBookDepth(
    marketId: string,
    outcome: number,
    levels: number = 10
  ): { bids: Array<{ price: number; amount: number }>; asks: Array<{ price: number; amount: number }> } {
    const buyKey = `${marketId}-${outcome}`;
    const buyOrders = this.buyOrders.get(buyKey) || [];
    const sellOrders = this.sellOrders.get(buyKey) || [];

    // Aggregate by price level
    const bids = this.aggregateOrdersByPrice(buyOrders.slice(0, levels));
    const asks = this.aggregateOrdersByPrice(sellOrders.slice(0, levels));

    return { bids, asks };
  }

  // Get order by ID
  getOrder(orderId: string): Order | undefined {
    return this.orderHistory.get(orderId);
  }

  // Get all orders for a market
  getMarketOrders(marketId: string): Order[] {
    return Array.from(this.orderHistory.values()).filter(
      order => order.marketId === marketId
    );
  }

  // Aggregate orders by price
  private aggregateOrdersByPrice(
    orders: Order[]
  ): Array<{ price: number; amount: number }> {
    const priceMap = new Map<number, number>();
    
    for (const order of orders) {
      const current = priceMap.get(order.price) || 0;
      priceMap.set(order.price, current + order.amount);
    }

    return Array.from(priceMap.entries()).map(([price, amount]) => ({
      price,
      amount
    }));
  }

  // Simulate EIP-712 signing
  private signTypedData(data: TypedOrderData): string {
    // In a real implementation, this would use a wallet to sign the typed data
    // For simulation, we create a deterministic hash
    const dataString = JSON.stringify(data);
    return `0x${this.simpleHash(dataString)}`;
  }

  // Simple hash function for simulation
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(64, '0');
  }

  // Utility delay
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Create singleton instance
export const orderBook = new OrderBook();
