// Core Types for Cross-Chain Polymarket

export type ParachainType = 'trading' | 'settlement' | 'oracle' | 'outcome' | 'asset-hub' | 'bridge-hub';

export interface Parachain {
  id: string;
  name: string;
  type: ParachainType;
  status: 'active' | 'syncing' | 'error';
  blockNumber: number;
  latency: number;
}

export interface XCMMessage {
  id: string;
  from: ParachainType;
  to: ParachainType;
  instruction: string;
  status: 'pending' | 'in-transit' | 'delivered' | 'failed';
  timestamp: number;
  topic?: string;
  payload?: any;
}

export interface Market {
  id: string;
  question: string;
  description: string;
  outcomes: string[];
  endDate: number;
  totalVolume: number;
  liquidity: number;
  resolved: boolean;
  resolution?: number;
  category: string;
  oracleType: 'chainlink' | 'uma';
}

export interface Order {
  id: string;
  marketId: string;
  outcome: number;
  type: 'buy' | 'sell';
  price: number;
  amount: number;
  status: 'signed' | 'open' | 'mined' | 'confirmed' | 'cancelled';
  timestamp: number;
  signature?: string;
}

export interface Position {
  marketId: string;
  outcome: number;
  shares: number;
  avgPrice: number;
  currentValue: number;
  pnl: number;
}

export interface Asset {
  symbol: string;
  name: string;
  balance: number;
  chain: ParachainType;
  price: number;
  logo?: string;
}

export interface OracleFeed {
  id: string;
  marketId: string;
  source: 'chainlink' | 'uma' | 'phala';
  value: number;
  confidence: number;
  timestamp: number;
  status: 'active' | 'stale' | 'disputed';
}

export interface TradeExecution {
  orderId: string;
  marketId: string;
  price: number;
  amount: number;
  fee: number;
  xcmMessages: XCMMessage[];
  status: 'pending' | 'settling' | 'completed';
}

export interface LiquidityPool {
  marketId: string;
  type: 'lmsr' | 'cpmm' | 'pm-amm';
  reserves: number[];
  totalLiquidity: number;
  fee: number;
  parameters?: {
    b?: number; // LMSR parameter
    k?: number; // CPMM parameter
  };
}

export interface CrossChainTransfer {
  id: string;
  asset: string;
  amount: number;
  from: ParachainType;
  to: ParachainType;
  type: 'reserve-backed' | 'teleport' | 'remote-locking';
  status: 'initiated' | 'in-transit' | 'completed' | 'failed';
  xcmMessages: XCMMessage[];
  timestamp: number;
}
