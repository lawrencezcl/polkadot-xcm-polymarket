import { PARACHAINS } from '../data/mockData';
import { Network, Database, Radio, Package, GitBranch, Shield } from 'lucide-react';

export default function Architecture() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">System Architecture</h1>
        <p className="text-slate-400">Multi-parachain architecture powered by XCM v4</p>
      </div>

      {/* Architecture Diagram */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 mb-8">
        <h2 className="text-xl font-bold text-white mb-6 text-center">Cross-Chain Message Flow</h2>
        <ArchitectureDiagram />
      </div>

      {/* Parachains Detailed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {[
          {
            icon: Radio,
            name: 'Trading Parachain',
            type: 'trading',
            description: 'Order intake, EIP-712 signing, lifecycle tracking',
            features: ['CLOB Service', 'Order Matching', 'EIP-712 Signatures', 'State Management'],
            color: 'pink'
          },
          {
            icon: Database,
            name: 'Settlement Parachain',
            type: 'settlement',
            description: 'Exchange contracts, deterministic settlement, portfolio updates',
            features: ['Exchange Contracts', 'Settlement Logic', 'Fee Accounting', 'Portfolio Sync'],
            color: 'blue'
          },
          {
            icon: Network,
            name: 'Oracle Parachain',
            type: 'oracle',
            description: 'Verifiable data ingestion and distribution',
            features: ['Chainlink Integration', 'UMA Optimistic Oracle', 'Data Verification', 'Cross-chain Distribution'],
            color: 'green'
          },
          {
            icon: Package,
            name: 'Outcome Tokens Parachain',
            type: 'outcome',
            description: 'Conditional token lifecycle and market adapters',
            features: ['Conditional Tokens', 'Mint/Burn Operations', 'Market Adapters', 'Negative Risk Handling'],
            color: 'purple'
          },
          {
            icon: GitBranch,
            name: 'Asset Hub',
            type: 'asset-hub',
            description: 'Multi-asset operations and reserve-backed transfers',
            features: ['Asset Management', 'Reserve-backed Transfers', 'Fee Handling', 'Multi-asset Support'],
            color: 'yellow'
          },
          {
            icon: Shield,
            name: 'Bridge Hub',
            type: 'bridge-hub',
            description: 'Cross-ecosystem connectivity and external routes',
            features: ['Bridge Pallets', 'Finality Verification', 'External Connectivity', 'Light Client'],
            color: 'red'
          }
        ].map((parachain) => (
          <ParachainCard key={parachain.type} {...parachain} />
        ))}
      </div>

      {/* XCM Patterns */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold text-white mb-4">XCM v4 Communication Patterns</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              pattern: 'Reserve-backed Transfer',
              instructions: ['WithdrawAsset', 'BuyExecution', 'DepositAsset', 'QueryResponse'],
              useCase: 'Move collateral between parachains via reserve location'
            },
            {
              pattern: 'Remote Transact',
              instructions: ['WithdrawAsset', 'BuyExecution', 'Transact', 'ReportError'],
              useCase: 'Execute settlement contracts on remote parachain'
            },
            {
              pattern: 'Oracle Distribution',
              instructions: ['QueryResponse', 'Expect*', 'DepositAsset'],
              useCase: 'Propagate verified oracle data across parachains'
            },
            {
              pattern: 'Remote Locking',
              instructions: ['LockAsset', 'NoteUnlockable', 'ExpectOrigin', 'QueryResponse'],
              useCase: 'Lock collateral while preserving custody'
            }
          ].map((pattern) => (
            <XCMPatternCard key={pattern.pattern} {...pattern} />
          ))}
        </div>
      </div>

      {/* Security Features */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Security Architecture</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              layer: 'Contract Layer',
              mitigations: ['Audited contracts', 'Reentrancy guards', 'Upgrade policies']
            },
            {
              layer: 'XCM Layer',
              mitigations: ['Barrier enforcement', 'Expect* validations', 'Version negotiation']
            },
            {
              layer: 'Bridge Layer',
              mitigations: ['Light client verification', 'Relayer RBAC', 'Circuit breakers']
            }
          ].map((security) => (
            <SecurityCard key={security.layer} {...security} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ArchitectureDiagram() {
  const chains = [
    { name: 'Trading', color: 'pink', top: '20%', left: '10%' },
    { name: 'Settlement', color: 'blue', top: '20%', left: '50%' },
    { name: 'Oracle', color: 'green', top: '20%', left: '85%' },
    { name: 'Outcome', color: 'purple', top: '60%', left: '10%' },
    { name: 'Asset Hub', color: 'yellow', top: '60%', left: '50%' },
    { name: 'Bridge', color: 'red', top: '60%', left: '85%' }
  ];

  return (
    <div className="relative h-96 bg-slate-800/30 rounded-xl border border-slate-700">
      {chains.map((chain) => (
        <div
          key={chain.name}
          className="absolute w-24 h-24 rounded-xl border-2 flex items-center justify-center text-center transition-transform hover:scale-110"
          style={{
            top: chain.top,
            left: chain.left,
            transform: 'translate(-50%, -50%)',
            borderColor: `var(--${chain.color}-500)`,
            background: `rgba(var(--${chain.color}-rgb), 0.1)`
          }}
        >
          <div className="text-sm font-medium text-white">{chain.name}</div>
        </div>
      ))}
      
      {/* Connection lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#ec4899" />
          </marker>
        </defs>
        <line x1="15%" y1="25%" x2="45%" y2="25%" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
        <line x1="55%" y1="25%" x2="80%" y2="25%" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
        <line x1="15%" y1="30%" x2="15%" y2="55%" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
        <line x1="50%" y1="30%" x2="50%" y2="55%" stroke="#ec4899" strokeWidth="2" markerEnd="url(#arrowhead)" />
      </svg>
      
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center">
        <div className="text-xs text-slate-500">XCM v4 Message Flow</div>
      </div>
    </div>
  );
}

function ParachainCard({ icon: Icon, name, description, features, color }: any) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-colors">
      <div className="flex items-start space-x-3 mb-3">
        <div className={`p-2 bg-${color}-500/20 rounded-lg`}>
          <Icon className={`w-5 h-5 text-${color}-500`} />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-white mb-1">{name}</h3>
          <p className="text-sm text-slate-400">{description}</p>
        </div>
      </div>
      <div className="space-y-2">
        {features.map((feature: string) => (
          <div key={feature} className="flex items-center space-x-2">
            <div className={`w-1.5 h-1.5 rounded-full bg-${color}-500`} />
            <span className="text-sm text-slate-300">{feature}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function XCMPatternCard({ pattern, instructions, useCase }: any) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <h4 className="text-sm font-bold text-white mb-2">{pattern}</h4>
      <div className="space-y-1 mb-3">
        {instructions.map((instruction: string, index: number) => (
          <div key={index} className="flex items-center space-x-2">
            <span className="text-xs text-pink-500">{index + 1}.</span>
            <span className="text-xs font-mono text-slate-300">{instruction}</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-400">{useCase}</p>
    </div>
  );
}

function SecurityCard({ layer, mitigations }: any) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
      <h4 className="text-sm font-bold text-white mb-3">{layer}</h4>
      <div className="space-y-2">
        {mitigations.map((mitigation: string) => (
          <div key={mitigation} className="flex items-start space-x-2">
            <Shield className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
            <span className="text-xs text-slate-300">{mitigation}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
