import { useEffect, useState } from 'react';
import { PARACHAINS, MARKETS, ASSETS } from '../data/mockData';
import { xcmSimulator } from '../lib/xcm/simulator';
import type { XCMMessage } from '../types';
import { ArrowRight, TrendingUp, Users, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [xcmMessages, setXcmMessages] = useState<XCMMessage[]>([]);
  const [stats, setStats] = useState({
    totalVolume: 0,
    activeMarkets: 0,
    xcmMessages: 0,
    activeTrades: 0
  });

  useEffect(() => {
    // Calculate stats
    const totalVolume = MARKETS.reduce((sum, m) => sum + m.totalVolume, 0);
    const activeMarkets = MARKETS.filter(m => !m.resolved).length;
    
    setStats({
      totalVolume,
      activeMarkets,
      xcmMessages: 12847,
      activeTrades: 342
    });

    // Simulate some XCM messages
    const simulateMessages = async () => {
      const msg1 = await xcmSimulator.createMessage(
        'trading',
        'settlement',
        'InitiateAssetsTransfer'
      );
      const msg2 = await xcmSimulator.createMessage(
        'oracle',
        'settlement',
        'QueryResponse'
      );
      setXcmMessages([msg1, msg2]);
    };
    
    simulateMessages();
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* Hero Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Cross-Chain Prediction Markets
        </h1>
        <p className="text-lg text-slate-400">
          Powered by Polkadot XCM v4 and distributed across specialized parachains
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={TrendingUp}
          label="Total Volume"
          value={formatNumber(stats.totalVolume)}
          change="+12.5%"
          trend="up"
        />
        <StatCard
          icon={BarChart3}
          label="Active Markets"
          value={stats.activeMarkets.toString()}
          change="+3"
          trend="up"
        />
        <StatCard
          icon={Zap}
          label="XCM Messages"
          value={stats.xcmMessages.toLocaleString()}
          change="+847"
          trend="up"
        />
        <StatCard
          icon={Users}
          label="Active Trades"
          value={stats.activeTrades.toString()}
          change="-12"
          trend="down"
        />
      </div>

      {/* Parachains Status */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4">Parachain Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PARACHAINS.map((chain) => (
            <ParachainCard key={chain.id} chain={chain} />
          ))}
        </div>
      </div>

      {/* Recent Markets */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Featured Markets</h2>
          <Link
            to="/markets"
            className="text-sm text-pink-500 hover:text-pink-400 flex items-center space-x-1"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="space-y-3">
          {MARKETS.slice(0, 3).map((market) => (
            <MarketPreviewCard key={market.id} market={market} />
          ))}
        </div>
      </div>

      {/* XCM Activity */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Recent XCM Messages</h2>
          <Link
            to="/crosschain"
            className="text-sm text-pink-500 hover:text-pink-400 flex items-center space-x-1"
          >
            <span>View details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="space-y-2">
          {xcmMessages.map((msg) => (
            <XCMMessageCard key={msg.id} message={msg} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, change, trend }: any) {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <Icon className="w-8 h-8 text-pink-500" />
        <span className={`text-sm font-medium ${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
          {change}
        </span>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  );
}

function ParachainCard({ chain }: any) {
  const statusColors = {
    active: 'bg-green-500',
    syncing: 'bg-yellow-500',
    error: 'bg-red-500'
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium text-white">{chain.name}</div>
        <div className={`w-2 h-2 rounded-full ${statusColors[chain.status]}`} />
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Block #{chain.blockNumber.toLocaleString()}</span>
        <span>{chain.latency}ms</span>
      </div>
    </div>
  );
}

function MarketPreviewCard({ market }: any) {
  return (
    <Link
      to={`/markets?id=${market.id}`}
      className="block bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="text-sm font-medium text-white mb-1">{market.question}</div>
          <div className="flex items-center space-x-3 text-xs text-slate-400">
            <span>{formatNumber(market.totalVolume)} volume</span>
            <span>{formatNumber(market.liquidity)} liquidity</span>
          </div>
        </div>
        <div className="ml-4 px-2 py-1 bg-slate-700 rounded text-xs text-slate-300">
          {market.category}
        </div>
      </div>
    </Link>
  );
}

function XCMMessageCard({ message }: any) {
  const statusColors = {
    pending: 'text-yellow-500',
    'in-transit': 'text-blue-500',
    delivered: 'text-green-500',
    failed: 'text-red-500'
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-sm font-mono text-slate-300">{message.instruction}</span>
          <ArrowRight className="w-4 h-4 text-slate-600" />
          <span className="text-xs text-slate-400">
            {message.from} → {message.to}
          </span>
        </div>
        <span className={`text-xs font-medium ${statusColors[message.status]}`}>
          {message.status}
        </span>
      </div>
    </div>
  );
}

function formatNumber(num: number) {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
}

import { BarChart3 } from 'lucide-react';
