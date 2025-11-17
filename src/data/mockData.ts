import type { Parachain, Market, Asset, OracleFeed, Position } from '../types';

export const PARACHAINS: Parachain[] = [
  {
    id: 'para-1000',
    name: 'Trading Parachain',
    type: 'trading',
    status: 'active',
    blockNumber: 2847592,
    latency: 12
  },
  {
    id: 'para-2000',
    name: 'Settlement Parachain',
    type: 'settlement',
    status: 'active',
    blockNumber: 2847589,
    latency: 15
  },
  {
    id: 'para-3000',
    name: 'Oracle Parachain',
    type: 'oracle',
    status: 'active',
    blockNumber: 2847591,
    latency: 18
  },
  {
    id: 'para-4000',
    name: 'Outcome Tokens Parachain',
    type: 'outcome',
    status: 'active',
    blockNumber: 2847590,
    latency: 14
  },
  {
    id: 'para-1000',
    name: 'Asset Hub',
    type: 'asset-hub',
    status: 'active',
    blockNumber: 2847593,
    latency: 10
  },
  {
    id: 'para-1013',
    name: 'Bridge Hub',
    type: 'bridge-hub',
    status: 'active',
    blockNumber: 2847588,
    latency: 20
  }
];

export const MARKETS: Market[] = [
  {
    id: 'market-1',
    question: 'Will DOT reach $10 by end of 2025?',
    description: 'This market resolves to YES if Polkadot (DOT) reaches or exceeds $10 USD on any major exchange before December 31, 2025, 11:59 PM UTC.',
    outcomes: ['YES', 'NO'],
    endDate: Date.now() + 90 * 24 * 60 * 60 * 1000,
    totalVolume: 2847592,
    liquidity: 485000,
    resolved: false,
    category: 'Crypto',
    oracleType: 'chainlink'
  },
  {
    id: 'market-2',
    question: 'Will XCM v5 be released in Q2 2025?',
    description: 'This market resolves to YES if Polkadot officially releases XCM v5 between April 1 and June 30, 2025.',
    outcomes: ['YES', 'NO'],
    endDate: Date.now() + 180 * 24 * 60 * 60 * 1000,
    totalVolume: 892450,
    liquidity: 215000,
    resolved: false,
    category: 'Technology',
    oracleType: 'uma'
  },
  {
    id: 'market-3',
    question: 'Number of active parachains by June 2025?',
    description: 'How many active parachains will be connected to Polkadot relay chain by June 30, 2025?',
    outcomes: ['<50', '50-75', '76-100', '>100'],
    endDate: Date.now() + 200 * 24 * 60 * 60 * 1000,
    totalVolume: 645820,
    liquidity: 180000,
    resolved: false,
    category: 'Technology',
    oracleType: 'chainlink'
  },
  {
    id: 'market-4',
    question: 'Will Polkadot TVL exceed $5B in 2025?',
    description: 'This market resolves to YES if Total Value Locked across all Polkadot parachains exceeds $5 billion USD at any point in 2025.',
    outcomes: ['YES', 'NO'],
    endDate: Date.now() + 365 * 24 * 60 * 60 * 1000,
    totalVolume: 1235680,
    liquidity: 340000,
    resolved: false,
    category: 'DeFi',
    oracleType: 'chainlink'
  },
  {
    id: 'market-5',
    question: 'ETH price on December 31, 2025?',
    description: 'What will be the closing price of Ethereum (ETH) on December 31, 2025?',
    outcomes: ['<$3000', '$3000-$5000', '$5000-$7000', '>$7000'],
    endDate: Date.now() + 400 * 24 * 60 * 60 * 1000,
    totalVolume: 3450890,
    liquidity: 720000,
    resolved: false,
    category: 'Crypto',
    oracleType: 'chainlink'
  }
];

export const ASSETS: Asset[] = [
  {
    symbol: 'DOT',
    name: 'Polkadot',
    balance: 1250.5,
    chain: 'asset-hub',
    price: 7.85
  },
  {
    symbol: 'USDT',
    name: 'Tether USD',
    balance: 10000,
    chain: 'asset-hub',
    price: 1.00
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    balance: 5000,
    chain: 'asset-hub',
    price: 1.00
  }
];

export const ORACLE_FEEDS: OracleFeed[] = [
  {
    id: 'feed-1',
    marketId: 'market-1',
    source: 'chainlink',
    value: 7.85,
    confidence: 0.98,
    timestamp: Date.now() - 5000,
    status: 'active'
  },
  {
    id: 'feed-2',
    marketId: 'market-4',
    source: 'chainlink',
    value: 3.2e9,
    confidence: 0.95,
    timestamp: Date.now() - 15000,
    status: 'active'
  },
  {
    id: 'feed-3',
    marketId: 'market-5',
    source: 'chainlink',
    value: 3450.25,
    confidence: 0.99,
    timestamp: Date.now() - 8000,
    status: 'active'
  }
];

export const POSITIONS: Position[] = [
  {
    marketId: 'market-1',
    outcome: 0,
    shares: 150,
    avgPrice: 0.58,
    currentValue: 92.25,
    pnl: 5.25
  },
  {
    marketId: 'market-4',
    outcome: 0,
    shares: 200,
    avgPrice: 0.45,
    currentValue: 98.00,
    pnl: 8.00
  }
];

export const XCM_INSTRUCTIONS = [
  'WithdrawAsset',
  'ReserveAssetDeposited',
  'DepositAsset',
  'BuyExecution',
  'Transact',
  'QueryResponse',
  'InitiateAssetsTransfer',
  'ReportError',
  'ExpectOrigin',
  'ExpectAsset',
  'LockAsset',
  'UnlockAsset'
];
