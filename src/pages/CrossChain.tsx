import { useState, useEffect } from 'react';
import { xcmSimulator } from '../lib/xcm/simulator';
import { PARACHAINS, ASSETS } from '../data/mockData';
import type { XCMMessage, ParachainType } from '../types';
import { ArrowRight, Send, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';

export default function CrossChain() {
  const [messages, setMessages] = useState<XCMMessage[]>([]);
  const [selectedFrom, setSelectedFrom] = useState<ParachainType>('trading');
  const [selectedTo, setSelectedTo] = useState<ParachainType>('settlement');
  const [transferAmount, setTransferAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);

  useEffect(() => {
    // Load existing messages
    setMessages(xcmSimulator.getAllMessages());
  }, []);

  const handleTransfer = async () => {
    if (!transferAmount || parseFloat(transferAmount) <= 0) return;

    setIsTransferring(true);
    try {
      const newMessages = await xcmSimulator.initiateAssetTransfer(
        'USDT',
        parseFloat(transferAmount),
        selectedFrom,
        selectedTo
      );
      
      setMessages([...messages, ...newMessages]);
      setTransferAmount('');
    } catch (error) {
      console.error('Transfer failed:', error);
    } finally {
      setIsTransferring(false);
    }
  };

  const handleRemoteCall = async () => {
    setIsTransferring(true);
    try {
      const newMessages = await xcmSimulator.executeRemoteTransact(
        'trading',
        'settlement',
        'exchange.settle',
        { orderId: '123', amount: 100 }
      );
      
      setMessages([...messages, ...newMessages]);
    } catch (error) {
      console.error('Remote call failed:', error);
    } finally {
      setIsTransferring(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Cross-Chain Operations</h1>
        <p className="text-slate-400">XCM v4 messaging and asset transfers across parachains</p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* XCM Message Flow */}
        <div className="col-span-12 lg:col-span-8">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">XCM Message Flow</h2>
            <MessageFlowVisualization />
          </div>

          {/* Transfer Interface */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Initiate Asset Transfer</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">From Parachain</label>
                <select
                  value={selectedFrom}
                  onChange={(e) => setSelectedFrom(e.target.value as ParachainType)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-pink-500"
                >
                  {PARACHAINS.map((chain) => (
                    <option key={chain.id} value={chain.type}>{chain.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">To Parachain</label>
                <select
                  value={selectedTo}
                  onChange={(e) => setSelectedTo(e.target.value as ParachainType)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-pink-500"
                >
                  {PARACHAINS.map((chain) => (
                    <option key={chain.id} value={chain.type}>{chain.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-400 mb-2">Amount (USDT)</label>
              <input
                type="number"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={handleTransfer}
                disabled={isTransferring || !transferAmount}
                className="px-4 py-3 bg-pink-600 hover:bg-pink-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>{isTransferring ? 'Transferring...' : 'Transfer Assets'}</span>
              </button>
              <button
                onClick={handleRemoteCall}
                disabled={isTransferring}
                className="px-4 py-3 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Zap className="w-4 h-4" />
                <span>{isTransferring ? 'Executing...' : 'Remote Transact'}</span>
              </button>
            </div>

            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg">
              <div className="text-xs text-slate-400 space-y-1">
                <div className="flex items-start space-x-2">
                  <span className="font-mono">1.</span>
                  <span>WithdrawAsset: Withdraw assets from source parachain</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-mono">2.</span>
                  <span>BuyExecution: Pay for cross-chain execution fees</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-mono">3.</span>
                  <span>DepositAsset: Deposit assets on destination parachain</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-mono">4.</span>
                  <span>QueryResponse: Confirm successful transfer</span>
                </div>
              </div>
            </div>
          </div>

          {/* Message History */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Recent XCM Messages</h2>
            <div className="space-y-2">
              {messages.slice(-10).reverse().map((msg) => (
                <XCMMessageRow key={msg.id} message={msg} />
              ))}
              {messages.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  No messages yet. Initiate a transfer to see XCM messages.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-span-12 lg:col-span-4">
          {/* XCM Stats */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold text-white mb-4">XCM Statistics</h3>
            <div className="space-y-3">
              <StatRow label="Total Messages" value="12,847" />
              <StatRow label="Success Rate" value="99.2%" />
              <StatRow label="Avg Latency" value="1.2s" />
              <StatRow label="Active Channels" value="15" />
            </div>
          </div>

          {/* Instruction Types */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">XCM Instructions</h3>
            <div className="space-y-2">
              {[
                'WithdrawAsset',
                'DepositAsset',
                'BuyExecution',
                'Transact',
                'QueryResponse',
                'InitiateAssetsTransfer',
                'ReportError',
                'ExpectOrigin'
              ].map((instruction) => (
                <div
                  key={instruction}
                  className="px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg text-sm font-mono text-slate-300"
                >
                  {instruction}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageFlowVisualization() {
  const steps = [
    { name: 'Trading', status: 'completed' },
    { name: 'Asset Hub', status: 'in-progress' },
    { name: 'Settlement', status: 'pending' }
  ];

  return (
    <div className="flex items-center justify-between">
      {steps.map((step, index) => (
        <div key={step.name} className="flex items-center flex-1">
          <div className="flex flex-col items-center flex-1">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
              step.status === 'completed' ? 'bg-green-500/20 border-2 border-green-500' :
              step.status === 'in-progress' ? 'bg-blue-500/20 border-2 border-blue-500 animate-pulse' :
              'bg-slate-700 border-2 border-slate-600'
            }`}>
              {step.status === 'completed' && <CheckCircle className="w-6 h-6 text-green-500" />}
              {step.status === 'in-progress' && <Clock className="w-6 h-6 text-blue-500" />}
              {step.status === 'pending' && <div className="w-3 h-3 bg-slate-500 rounded-full" />}
            </div>
            <div className="text-sm font-medium text-white">{step.name}</div>
          </div>
          {index < steps.length - 1 && (
            <div className="flex-1 h-0.5 bg-slate-700 mx-2" />
          )}
        </div>
      ))}
    </div>
  );
}

function XCMMessageRow({ message }: { message: XCMMessage }) {
  const statusIcons = {
    pending: <Clock className="w-4 h-4 text-yellow-500" />,
    'in-transit': <ArrowRight className="w-4 h-4 text-blue-500" />,
    delivered: <CheckCircle className="w-4 h-4 text-green-500" />,
    failed: <XCircle className="w-4 h-4 text-red-500" />
  };

  const statusColors = {
    pending: 'bg-yellow-500/20 border-yellow-500/50',
    'in-transit': 'bg-blue-500/20 border-blue-500/50',
    delivered: 'bg-green-500/20 border-green-500/50',
    failed: 'bg-red-500/20 border-red-500/50'
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-mono font-medium text-white">{message.instruction}</span>
          <div className={`px-2 py-0.5 border rounded ${statusColors[message.status]}`}>
            <div className="flex items-center space-x-1">
              {statusIcons[message.status]}
              <span className="text-xs">{message.status}</span>
            </div>
          </div>
        </div>
        <span className="text-xs text-slate-500">{message.topic}</span>
      </div>
      <div className="flex items-center space-x-2 text-sm text-slate-400">
        <span>{message.from}</span>
        <ArrowRight className="w-3 h-3" />
        <span>{message.to}</span>
        <span className="ml-auto text-xs">{new Date(message.timestamp).toLocaleTimeString()}</span>
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}
