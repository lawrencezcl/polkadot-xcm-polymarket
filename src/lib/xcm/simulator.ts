import type { XCMMessage, ParachainType } from '../../types';

// XCM v4 Message Simulator
export class XCMSimulator {
  private messages: Map<string, XCMMessage> = new Map();
  private callbacks: Map<string, (message: XCMMessage) => void> = new Map();

  // Create a new XCM message
  createMessage(
    from: ParachainType,
    to: ParachainType,
    instruction: string,
    payload?: any
  ): XCMMessage {
    const message: XCMMessage = {
      id: `xcm-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      from,
      to,
      instruction,
      status: 'pending',
      timestamp: Date.now(),
      topic: `topic-${Date.now()}`,
      payload
    };

    this.messages.set(message.id, message);
    return message;
  }

  // Simulate message sending
  async sendMessage(message: XCMMessage): Promise<void> {
    this.updateMessageStatus(message.id, 'in-transit');
    
    // Simulate network latency
    await this.delay(this.getNetworkLatency(message.from, message.to));
    
    // Simulate processing
    const success = Math.random() > 0.05; // 95% success rate
    
    if (success) {
      this.updateMessageStatus(message.id, 'delivered');
      this.triggerCallback(message.id);
    } else {
      this.updateMessageStatus(message.id, 'failed');
    }
  }

  // Reserve-backed asset transfer
  async initiateAssetTransfer(
    asset: string,
    amount: number,
    from: ParachainType,
    to: ParachainType,
    transferType: 'reserve-backed' | 'teleport' | 'local-reserve' = 'reserve-backed'
  ): Promise<XCMMessage[]> {
    const messages: XCMMessage[] = [];

    // Step 1: WithdrawAsset on source
    const withdrawMsg = this.createMessage(from, 'asset-hub', 'WithdrawAsset', {
      asset,
      amount
    });
    messages.push(withdrawMsg);
    await this.sendMessage(withdrawMsg);

    // Step 2: BuyExecution for fees
    const buyExecMsg = this.createMessage('asset-hub', 'asset-hub', 'BuyExecution', {
      fees: 0.01
    });
    messages.push(buyExecMsg);
    await this.sendMessage(buyExecMsg);

    // Step 3: DepositAsset on destination
    const depositMsg = this.createMessage('asset-hub', to, 'DepositAsset', {
      asset,
      amount,
      beneficiary: to
    });
    messages.push(depositMsg);
    await this.sendMessage(depositMsg);

    // Step 4: QueryResponse for confirmation
    const responseMsg = this.createMessage(to, from, 'QueryResponse', {
      success: true,
      topic: withdrawMsg.topic
    });
    messages.push(responseMsg);
    await this.sendMessage(responseMsg);

    return messages;
  }

  // Remote transaction execution
  async executeRemoteTransact(
    from: ParachainType,
    to: ParachainType,
    call: string,
    params: any
  ): Promise<XCMMessage[]> {
    const messages: XCMMessage[] = [];

    // Step 1: Prepare execution context
    const originMsg = this.createMessage(from, to, 'ExpectOrigin', {
      origin: from
    });
    messages.push(originMsg);
    await this.sendMessage(originMsg);

    // Step 2: BuyExecution
    const buyExecMsg = this.createMessage(from, to, 'BuyExecution', {
      fees: 0.02
    });
    messages.push(buyExecMsg);
    await this.sendMessage(buyExecMsg);

    // Step 3: Transact
    const transactMsg = this.createMessage(from, to, 'Transact', {
      call,
      params,
      weightLimit: 1000000000
    });
    messages.push(transactMsg);
    await this.sendMessage(transactMsg);

    // Step 4: Report result
    const reportMsg = this.createMessage(to, from, 'QueryResponse', {
      success: true,
      result: { executed: true }
    });
    messages.push(reportMsg);
    await this.sendMessage(reportMsg);

    return messages;
  }

  // Simulate oracle data propagation
  async propagateOracleData(
    oracleData: any,
    targetChains: ParachainType[]
  ): Promise<XCMMessage[]> {
    const messages: XCMMessage[] = [];

    for (const target of targetChains) {
      const msg = this.createMessage('oracle', target, 'QueryResponse', {
        oracleData,
        verified: true
      });
      messages.push(msg);
      await this.sendMessage(msg);
    }

    return messages;
  }

  // Get message by ID
  getMessage(id: string): XCMMessage | undefined {
    return this.messages.get(id);
  }

  // Get all messages
  getAllMessages(): XCMMessage[] {
    return Array.from(this.messages.values());
  }

  // Get messages between specific chains
  getMessagesBetweenChains(from: ParachainType, to: ParachainType): XCMMessage[] {
    return Array.from(this.messages.values()).filter(
      msg => msg.from === from && msg.to === to
    );
  }

  // Subscribe to message updates
  onMessageUpdate(messageId: string, callback: (message: XCMMessage) => void): void {
    this.callbacks.set(messageId, callback);
  }

  // Update message status
  private updateMessageStatus(messageId: string, status: XCMMessage['status']): void {
    const message = this.messages.get(messageId);
    if (message) {
      message.status = status;
      this.messages.set(messageId, message);
    }
  }

  // Trigger callback for message
  private triggerCallback(messageId: string): void {
    const callback = this.callbacks.get(messageId);
    const message = this.messages.get(messageId);
    if (callback && message) {
      callback(message);
    }
  }

  // Simulate network latency based on chain types
  private getNetworkLatency(from: ParachainType, to: ParachainType): number {
    const baseLatency = 500; // 500ms base
    const randomJitter = Math.random() * 300; // 0-300ms jitter
    return baseLatency + randomJitter;
  }

  // Utility delay function
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Clear all messages
  clear(): void {
    this.messages.clear();
    this.callbacks.clear();
  }
}

// Create singleton instance
export const xcmSimulator = new XCMSimulator();
