// Real Polkadot Wallet Integration
import { web3Enable, web3Accounts, web3FromSource } from '@polkadot/extension-dapp';
import { ApiPromise, WsProvider } from '@polkadot/api';

// Type definition for injected account
export interface InjectedAccountWithMeta {
  address: string;
  meta: {
    name?: string;
    source: string;
    whenCreated?: number;
  };
  type?: string;
}

export interface WalletState {
  isConnected: boolean;
  accounts: InjectedAccountWithMeta[];
  selectedAccount: InjectedAccountWithMeta | null;
  api: ApiPromise | null;
  isLoading: boolean;
  error: string | null;
}

// Polkadot network endpoints
export const NETWORK_ENDPOINTS = {
  'polkadot': 'wss://rpc.polkadot.io',
  'kusama': 'wss://kusama-rpc.polkadot.io',
  'westend': 'wss://westend-rpc.polkadot.io',
  'rococo': 'wss://rococo-rpc.polkadot.io',
  'local': 'ws://127.0.0.1:9944'
};

export class PolkadotWallet {
  private api: ApiPromise | null = null;
  private accounts: InjectedAccountWithMeta[] = [];
  private selectedAccount: InjectedAccountWithMeta | null = null;
  private injector: any = null;

  // Enable wallet extension
  async enable(): Promise<boolean> {
    try {
      const extensions = await web3Enable('Polkadot XCM Polymarket');
      
      if (extensions.length === 0) {
        throw new Error('No Polkadot wallet extension found. Please install Polkadot.js extension, Talisman, or SubWallet.');
      }
      
      return true;
    } catch (error) {
      console.error('Failed to enable wallet:', error);
      throw error;
    }
  }

  // Get all available accounts
  async getAccounts(): Promise<InjectedAccountWithMeta[]> {
    try {
      this.accounts = await web3Accounts();
      return this.accounts;
    } catch (error) {
      console.error('Failed to get accounts:', error);
      throw error;
    }
  }

  // Connect to a specific account
  async selectAccount(account: InjectedAccountWithMeta): Promise<void> {
    try {
      this.selectedAccount = account;
      this.injector = await web3FromSource(account.meta.source);
    } catch (error) {
      console.error('Failed to select account:', error);
      throw error;
    }
  }

  // Connect to a Polkadot network
  async connectToNetwork(networkKey: keyof typeof NETWORK_ENDPOINTS = 'westend'): Promise<ApiPromise> {
    try {
      const endpoint = NETWORK_ENDPOINTS[networkKey];
      const wsProvider = new WsProvider(endpoint);
      
      this.api = await ApiPromise.create({ provider: wsProvider });
      await this.api.isReady;
      
      return this.api;
    } catch (error) {
      console.error('Failed to connect to network:', error);
      throw error;
    }
  }

  // Get account balance
  async getBalance(address: string): Promise<{ free: string; reserved: string; total: string }> {
    if (!this.api) {
      throw new Error('Not connected to network');
    }

    try {
      const { data: { free, reserved } } = await this.api.query.system.account(address) as any;
      
      const freeBalance = free.toBigInt();
      const reservedBalance = reserved.toBigInt();
      const totalBalance = freeBalance + reservedBalance;

      return {
        free: this.formatBalance(freeBalance),
        reserved: this.formatBalance(reservedBalance),
        total: this.formatBalance(totalBalance)
      };
    } catch (error) {
      console.error('Failed to get balance:', error);
      throw error;
    }
  }

  // Format balance from planck to DOT (divide by 10^10)
  private formatBalance(planck: bigint): string {
    const divisor = BigInt(10 ** 10);
    const whole = planck / divisor;
    const remainder = planck % divisor;
    const decimal = remainder.toString().padStart(10, '0').slice(0, 4);
    return `${whole}.${decimal}`;
  }

  // Sign and send a transaction
  async signAndSend(extrinsic: any, statusCallback?: (status: any) => void): Promise<string> {
    if (!this.selectedAccount || !this.injector) {
      throw new Error('No account selected');
    }

    return new Promise((resolve, reject) => {
      extrinsic.signAndSend(
        this.selectedAccount!.address,
        { signer: this.injector.signer },
        ({ status, dispatchError }: any) => {
          if (statusCallback) {
            statusCallback(status);
          }

          if (status.isInBlock) {
            console.log(`Transaction included in block: ${status.asInBlock}`);
          }

          if (status.isFinalized) {
            console.log(`Transaction finalized in block: ${status.asFinalized}`);
            
            if (dispatchError) {
              if (dispatchError.isModule) {
                const decoded = this.api!.registry.findMetaError(dispatchError.asModule);
                reject(new Error(`${decoded.section}.${decoded.name}: ${decoded.docs.join(' ')}`));
              } else {
                reject(new Error(dispatchError.toString()));
              }
            } else {
              resolve(status.asFinalized.toString());
            }
          }
        }
      ).catch(reject);
    });
  }

  // Disconnect
  async disconnect(): Promise<void> {
    if (this.api) {
      await this.api.disconnect();
      this.api = null;
    }
    this.selectedAccount = null;
    this.injector = null;
  }

  // Getters
  getApi(): ApiPromise | null {
    return this.api;
  }

  getSelectedAccount(): InjectedAccountWithMeta | null {
    return this.selectedAccount;
  }

  getInjector(): any {
    return this.injector;
  }

  isConnected(): boolean {
    return this.api !== null && this.selectedAccount !== null;
  }
}

// Create singleton instance
export const polkadotWallet = new PolkadotWallet();
