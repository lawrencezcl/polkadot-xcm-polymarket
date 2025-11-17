import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WalletProvider, useWallet } from './contexts/WalletContext';
import Dashboard from './pages/Dashboard';
import Markets from './pages/Markets';
import CrossChain from './pages/CrossChain';
import Architecture from './pages/Architecture';
import Portfolio from './pages/Portfolio';
import { Activity, BarChart3, GitBranch, Layout, Wallet, ChevronDown, LogOut, Loader2 } from 'lucide-react';
import { useState } from 'react';

const queryClient = new QueryClient();

function WalletButton() {
  const { isConnected, selectedAccount, accounts, isLoading, error, connect, disconnect, selectAccount } = useWallet();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleConnect = async () => {
    try {
      await connect();
    } catch (err) {
      console.error('Failed to connect wallet:', err);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (isLoading) {
    return (
      <button
        disabled
        className="px-4 py-2 bg-slate-700 text-slate-400 rounded-lg text-sm font-medium flex items-center space-x-2"
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Connecting...</span>
      </button>
    );
  }

  if (isConnected && selectedAccount) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span>{selectedAccount.meta.name || formatAddress(selectedAccount.address)}</span>
          <ChevronDown className="w-4 h-4" />
        </button>

        {showDropdown && (
          <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-lg shadow-xl z-50">
            <div className="p-3 border-b border-slate-700">
              <div className="text-xs text-slate-400 mb-1">Connected Account</div>
              <div className="text-sm text-white font-mono">{formatAddress(selectedAccount.address)}</div>
              <div className="text-xs text-slate-500 mt-1">{selectedAccount.meta.source}</div>
            </div>

            {accounts.length > 1 && (
              <div className="p-2 border-b border-slate-700">
                <div className="text-xs text-slate-400 mb-2">Switch Account</div>
                {accounts.map((account) => (
                  <button
                    key={account.address}
                    onClick={() => {
                      selectAccount(account);
                      setShowDropdown(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded text-sm ${
                      account.address === selectedAccount.address
                        ? 'bg-pink-500/20 text-pink-400'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {account.meta.name || formatAddress(account.address)}
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => {
                disconnect();
                setShowDropdown(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-red-400 hover:bg-slate-800 rounded-b-lg"
            >
              <LogOut className="w-4 h-4" />
              <span>Disconnect</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end">
      <button
        onClick={handleConnect}
        className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-sm font-medium transition-colors"
      >
        Connect Wallet
      </button>
      {error && (
        <div className="absolute top-14 right-0 mt-2 p-3 bg-red-900/50 border border-red-700 rounded-lg text-xs text-red-300 max-w-sm">
          {error}
        </div>
      )}
    </div>
  );
}

function Navigation() {
  const location = useLocation();
  const { isConnected, api } = useWallet();
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: Layout },
    { path: '/markets', label: 'Markets', icon: BarChart3 },
    { path: '/crosschain', label: 'Cross-Chain', icon: GitBranch },
    { path: '/architecture', label: 'Architecture', icon: Activity },
    { path: '/portfolio', label: 'Portfolio', icon: Wallet }
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 bg-slate-950 border-b border-slate-800 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="text-xl font-bold text-white">
              Polkadot<span className="text-pink-500">XCM</span> Polymarket
            </Link>
            <div className="flex space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-4 py-2 bg-slate-900 rounded-lg">
              <div className={`w-2 h-2 rounded-full ${isConnected && api ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
              <span className="text-sm text-slate-400">
                {isConnected && api ? 'Westend Testnet' : 'No Network'}
              </span>
            </div>
            <WalletButton />
          </div>
        </div>
      </div>
    </nav>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navigation />
      <main className="pt-16">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/markets" element={<Markets />} />
          <Route path="/crosschain" element={<CrossChain />} />
          <Route path="/architecture" element={<Architecture />} />
          <Route path="/portfolio" element={<Portfolio />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WalletProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </WalletProvider>
    </QueryClientProvider>
  );
}

export default App;
