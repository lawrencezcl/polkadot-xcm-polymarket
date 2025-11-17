// @ts-nocheck
import { useState } from 'react';
import { MARKETS } from '../data/mockData';
import { LSMRMarketMaker, createMarketMaker } from '../lib/amm/lsmr';
import { orderBook } from '../lib/trading/orderbook';
import type { Market } from '../types';
import { TrendingUp, Clock, DollarSign, BarChart2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function Markets() {
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(MARKETS[0]);
  const [selectedOutcome, setSelectedOutcome] = useState(0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Prediction Markets</h1>
        <p className="text-slate-400">Trade on cross-chain markets with XCM-powered settlement</p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Markets List */}
        <div className="col-span-12 lg:col-span-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-4">Active Markets</h2>
            <div className="space-y-3">
              {MARKETS.map((market) => (
                <MarketCard
                  key={market.id}
                  market={market}
                  selected={selectedMarket?.id === market.id}
                  onClick={() => setSelectedMarket(market)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Trading Interface */}
        <div className="col-span-12 lg:col-span-8">
          {selectedMarket && (
            <TradingInterface
              market={selectedMarket}
              selectedOutcome={selectedOutcome}
              onOutcomeChange={setSelectedOutcome}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function MarketCard({ market, selected, onClick }: any) {
  const mm = createMarketMaker(market.outcomes.length, 100);
  const prices = mm.getAllPrices();

  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-slate-800/50 border rounded-lg p-4 transition-all ${
        selected ? 'border-pink-500' : 'border-slate-700 hover:border-slate-600'
      }`}
    >
      <div className="mb-2">
        <div className="text-sm font-medium text-white mb-1">{market.question}</div>
        <div className="flex items-center space-x-2">
          <span className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-300">
            {market.category}
          </span>
          <span className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-300">
            {market.oracleType}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{formatNumber(market.totalVolume)} Vol</span>
        <span>{formatNumber(market.liquidity)} Liq</span>
      </div>
      {/* Price indicators */}
      <div className="mt-2 flex space-x-1">
        {prices.map((price, i) => (
          <div key={i} className="flex-1 h-1 bg-slate-700 rounded overflow-hidden">
            <div
              className="h-full bg-pink-500"
              style={{ width: `${price * 100}%` }}
            />
          </div>
        ))}
      </div>
    </button>
  );
}

function TradingInterface({ market, selectedOutcome, onOutcomeChange }: any) {
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [mm] = useState(() => createMarketMaker(market.outcomes.length, 100));

  const prices = mm.getAllPrices();
  const currentPrice = prices[selectedOutcome];
  const cost = amount ? mm.getCostToBuy(selectedOutcome, parseFloat(amount)) : 0;

  const handleTrade = async () => {
    if (!amount || parseFloat(amount) <= 0) return;

    try {
      const order = orderBook.createOrder(
        market.id,
        selectedOutcome,
        tradeType,
        currentPrice,
        parseFloat(amount)
      );
      
      await orderBook.submitOrder(order);
      setAmount('');
      alert(`Order submitted! ID: ${order.id}`);
    } catch (error) {
      alert('Trade failed: ' + (error as Error).message);
    }
  };

  // Generate fake price history
  const priceHistory = Array.from({ length: 24 }, (_, i) => ({
    time: i,
    price: currentPrice + (Math.random() - 0.5) * 0.1
  }));

  return (
    <div className="space-y-6">
      {/* Market Info */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-2">{market.question}</h2>
        <p className="text-sm text-slate-400 mb-4">{market.description}</p>
        
        <div className="grid grid-cols-4 gap-4">
          <StatItem icon={DollarSign} label="Volume" value={formatNumber(market.totalVolume)} />
          <StatItem icon={TrendingUp} label="Liquidity" value={formatNumber(market.liquidity)} />
          <StatItem icon={Clock} label="Ends" value={getDaysUntil(market.endDate)} />
          <StatItem icon={BarChart2} label="Oracle" value={market.oracleType} />
        </div>
      </div>

      {/* Price Chart */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Price History</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={priceHistory}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#64748b" />
            <YAxis stroke="#64748b" domain={[0, 1]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
              labelStyle={{ color: '#94a3b8' }}
            />
            <Area type="monotone" dataKey="price" stroke="#ec4899" fillOpacity={1} fill="url(#colorPrice)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Outcomes Selection */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Outcomes</h3>
        <div className="grid grid-cols-2 gap-3">
          {market.outcomes.map((outcome: string, index: number) => (
            <button
              key={index}
              onClick={() => onOutcomeChange(index)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedOutcome === index
                  ? 'border-pink-500 bg-pink-500/10'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
              }`}
            >
              <div className="text-lg font-bold text-white mb-1">{outcome}</div>
              <div className="text-2xl font-bold text-pink-500">
                {(prices[index] * 100).toFixed(1)}%
              </div>
              <div className="text-xs text-slate-400 mt-1">
                ${prices[index].toFixed(3)} per share
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Trade Form */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">Place Order</h3>
        
        {/* Buy/Sell Toggle */}
        <div className="flex space-x-2 mb-4">
          <button
            onClick={() => setTradeType('buy')}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
              tradeType === 'buy'
                ? 'bg-green-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setTradeType('sell')}
            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
              tradeType === 'sell'
                ? 'bg-red-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
          >
            Sell
          </button>
        </div>

        {/* Amount Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-400 mb-2">
            Amount (shares)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
          />
        </div>

        {/* Trade Summary */}
        {amount && parseFloat(amount) > 0 && (
          <div className="bg-slate-800/50 rounded-lg p-4 mb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Price per share</span>
              <span className="text-white">${currentPrice.toFixed(3)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Total cost</span>
              <span className="text-white">${cost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Estimated fee</span>
              <span className="text-white">${(cost * 0.01).toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-700 pt-2 flex justify-between font-medium">
              <span className="text-slate-300">Total</span>
              <span className="text-white">${(cost * 1.01).toFixed(2)}</span>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleTrade}
          disabled={!amount || parseFloat(amount) <= 0}
          className="w-full py-3 bg-pink-600 hover:bg-pink-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors"
        >
          Place {tradeType} Order
        </button>

        <p className="text-xs text-slate-500 mt-3 text-center">
          Orders are settled cross-chain via XCM v4 messaging
        </p>
      </div>
    </div>
  );
}

function StatItem({ icon: Icon, label, value }: any) {
  return (
    <div className="text-center">
      <Icon className="w-5 h-5 text-pink-500 mx-auto mb-1" />
      <div className="text-xs text-slate-400 mb-1">{label}</div>
      <div className="text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

function formatNumber(num: number) {
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
}

function getDaysUntil(timestamp: number) {
  const days = Math.floor((timestamp - Date.now()) / (1000 * 60 * 60 * 24));
  return `${days}d`;
}
