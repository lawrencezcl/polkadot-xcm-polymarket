import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { polkadotWallet, type WalletState, NETWORK_ENDPOINTS, type InjectedAccountWithMeta } from '../lib/wallet/polkadotWallet';

interface WalletContextType extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  selectAccount: (account: InjectedAccountWithMeta) => Promise<void>;
  selectNetwork: (network: keyof typeof NETWORK_ENDPOINTS) => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    accounts: [],
    selectedAccount: null,
    api: null,
    isLoading: false,
    error: null
  });

  const connect = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      // Enable wallet extension
      await polkadotWallet.enable();
      
      // Get accounts
      const accounts = await polkadotWallet.getAccounts();
      
      if (accounts.length === 0) {
        throw new Error('No accounts found. Please create an account in your wallet extension.');
      }

      // Auto-select first account
      await polkadotWallet.selectAccount(accounts[0]);
      
      // Connect to Westend testnet by default
      const api = await polkadotWallet.connectToNetwork('westend');
      
      setState({
        isConnected: true,
        accounts,
        selectedAccount: accounts[0],
        api,
        isLoading: false,
        error: null
      });
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: (error as Error).message
      }));
      throw error;
    }
  };

  const disconnect = async () => {
    await polkadotWallet.disconnect();
    setState({
      isConnected: false,
      accounts: [],
      selectedAccount: null,
      api: null,
      isLoading: false,
      error: null
    });
  };

  const selectAccount = async (account: InjectedAccountWithMeta) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      await polkadotWallet.selectAccount(account);
      setState(prev => ({
        ...prev,
        selectedAccount: account,
        isLoading: false
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: (error as Error).message
      }));
    }
  };

  const selectNetwork = async (network: keyof typeof NETWORK_ENDPOINTS) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const api = await polkadotWallet.connectToNetwork(network);
      setState(prev => ({
        ...prev,
        api,
        isLoading: false
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: (error as Error).message
      }));
    }
  };

  return (
    <WalletContext.Provider value={{ ...state, connect, disconnect, selectAccount, selectNetwork }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
