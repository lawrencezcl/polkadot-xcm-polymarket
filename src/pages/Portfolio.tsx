// @ts-nocheck
import { useState } from 'react';
import { ASSETS, POSITIONS, MARKETS } from '../data/mockData';
import { TrendingUp, TrendingDown, Wallet, PieChart } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function Portfolio() {
  const [totalValue] = useState(() => {
    const assetValue = ASSETS.reduce((sum, asset) => sum + asset.balance * asset.price, 0);
    const positionValue = POSITIONS.reduce((sum, pos) => sum + pos.currentValue, 0);
    return assetValue + positionValue;
  });

  const [totalPnL] = useState(() => {
    return POSITIONS.reduce((sum, pos) => sum + pos.pnl, 0);
  });

  const assetDistribution = ASSETS.map(asset => ({
    name: asset.symbol,
    value: asset.balance * asset.price
  }));

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Portfolio</h1>
        <p className="text-slate-400">Track your assets and positions across all parachains</p>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-2">
            <Wallet className="w-6 h-6 text-pink-500" />
            <span className="text-sm text-slate-400">Total Value</span>
          </div>
          <div className="text-3xl font-bold text-white">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-2">
            <TrendingUp className="w-6 h-6 text-green-500" />
            <span className="text-sm text-slate-400">Total P&L</span>
          </div>
          <div className={`text-3xl font-bold ${totalPnL >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
          </div>
          <div className="text-sm text-slate-400 mt-1">
            {((totalPnL / totalValue) * 100).toFixed(2)}% return
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-2">
            <PieChart className="w-6 h-6 text-blue-500" />
            <span className="text-sm text-slate-400">Active Positions</span>
          </div>
          <div className="text-3xl font-bold text-white">{POSITIONS.length}</div>
          <div className="text-sm text-slate-400 mt-1">Across {MARKETS.length} markets</div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Assets */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Assets</h2>
            <div className="space-y-3">
              {ASSETS.map((asset) => (
                <AssetRow key={asset.symbol} asset={asset} />
              ))}
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Active Positions</h2>
            <div className="space-y-3">
              {POSITIONS.map((position) => {
                const market = MARKETS.find(m => m.id === position.marketId);
                return market && <PositionRow key={`${position.marketId}-${position.outcome}`} position={position} market={market} />;
              })}
              {POSITIONS.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  No active positions. Start trading to see your positions here.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Asset Distribution */}
        <div className="col-span-12 lg:col-span-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Asset Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={assetDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {assetDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                  formatter={(value: any) => `$${value.toFixed(2)}`}
                />
                <Legend />
              </RePieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mt-6">
            <h3 className="text-lg font-bold text-white mb-4">Cross-Chain Activity</h3>
            <div className="space-y-3">
              {[
                { chain: 'Trading Parachain', txCount: 23, lastActive: '2 min ago' },
                { chain: 'Settlement Parachain', txCount: 18, lastActive: '5 min ago' },
                { chain: 'Asset Hub', txCount: 42, lastActive: '1 min ago' }
              ].map((activity) => (
                <div key={activity.chain} className="bg-slate-800/50 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-sm font-medium text-white">{activity.chain}</span>
                    <span className="text-xs text-slate-400">{activity.lastActive}</span>
                  </div>
                  <div className="text-xs text-slate-400">{activity.txCount} transactions</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AssetRow({ asset }: any) {
  const value = asset.balance * asset.price;
  
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold text-white">{asset.symbol[0]}</span>
          </div>
          <div>
            <div className="text-sm font-medium text-white">{asset.symbol}</div>
            <div className="text-xs text-slate-400">{asset.name}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-semibold text-white">
            {asset.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {asset.symbol}
          </div>
          <div className="text-xs text-slate-400">
            ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-slate-500">On {asset.chain}</span>
        <span className="text-slate-400">${asset.price} per token</span>
      </div>
    </div>
  );
}

function PositionRow({ position, market }: any) {
  const pnlPercent = (position.pnl / (position.shares * position.avgPrice)) * 100;
  
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="text-sm font-medium text-white mb-1">{market.question}</div>
          <div className="flex items-center space-x-2">
            <span className="text-xs px-2 py-1 bg-pink-500/20 text-pink-400 rounded">
              {market.outcomes[position.outcome]}
            </span>
            <span className="text-xs text-slate-400">
              {position.shares} shares @ ${position.avgPrice.toFixed(3)}
            </span>
          </div>
        </div>
        <div className="ml-4 text-right">
          <div className="text-sm font-semibold text-white">
            ${position.currentValue.toFixed(2)}
          </div>
          <div className={`flex items-center space-x-1 text-xs ${position.pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {position.pnl >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{position.pnl >= 0 ? '+' : ''}${position.pnl.toFixed(2)}</span>
            <span>({pnlPercent.toFixed(1)}%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const COLORS = ['#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
