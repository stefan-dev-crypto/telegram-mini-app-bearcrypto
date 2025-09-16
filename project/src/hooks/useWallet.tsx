import { useState, useEffect } from 'react';
import { 
  connectWallet, 
  disconnectWallet, 
  getWalletBalance, 
  sendUSDTTransaction,
  isWalletConnected,
  getWalletAddress,
  onWalletConnectionChange,
  initializeTonConnect
} from '../lib/tonConnect';
import { supabase } from '../lib/supabase';

interface Wallet {
  isConnected: boolean;
  address?: string;
  tonBalance: number;
  usdtBalance: number;
  isLoading: boolean;
  walletType?: string;
}

export const useWallet = (userId: string) => {
  const [wallet, setWallet] = useState<Wallet>({
    isConnected: false,
    tonBalance: 0,
    usdtBalance: 0,
    isLoading: false
  });

  // Initialize TonConnect on mount
  useEffect(() => {
    const initialize = async () => {
      await initializeTonConnect();
      checkConnection();
    };
    initialize();
  }, []);

  // Check wallet connection status
  const checkConnection = async () => {
    const connected = isWalletConnected();
    const address = getWalletAddress();
    
    if (connected && address) {
      setWallet(prev => ({
        ...prev,
        isConnected: true,
        address
      }));
      await updateBalance();
    } else {
      setWallet(prev => ({
        ...prev,
        isConnected: false,
        address: undefined,
        tonBalance: 0,
        usdtBalance: 0
      }));
    }
  };

  // Listen for connection changes
  useEffect(() => {
    const unsubscribe = onWalletConnectionChange(() => {
      checkConnection();
    });
    
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const updateBalance = async () => {
    try {
      const result = await getWalletBalance();
      if (result.success) {
        setWallet(prev => ({ 
          ...prev, 
          tonBalance: result.tonBalance || 0,
          usdtBalance: result.usdtBalance || 0
        }));
      }
    } catch (error) {
      console.error('Failed to update balance:', error);
    }
  };

  const connect = async (walletType: 'tonkeeper' | 'telegram' = 'tonkeeper') => {
    setWallet(prev => ({ ...prev, isLoading: true }));
    
    try {
      const result = await connectWallet(walletType);
      
      if (result.success && result.address) {
        // Update user wallet address in database
        try {
          await supabase
            .from('users')
            .update({ 
              wallet_address: result.address,
              wallet_type: result.walletType 
            })
            .eq('id', userId);
        } catch (dbError) {
          console.warn('Could not update database:', dbError);
        }

        setWallet(prev => ({
          ...prev,
          isConnected: true,
          address: result.address,
          walletType: result.walletType,
          isLoading: false
        }));

        await updateBalance();
        return { success: true, address: result.address };
      } else {
        throw new Error(result.error || 'Connection failed');
      }
    } catch (error) {
      setWallet(prev => ({ ...prev, isLoading: false }));
      return { success: false, error: error.message };
    }
  };

  const disconnect = async () => {
    try {
      await disconnectWallet();
      
      // Remove wallet address from database
      try {
        await supabase
          .from('users')
          .update({ 
            wallet_address: null,
            wallet_type: null 
          })
          .eq('id', userId);
      } catch (dbError) {
        console.warn('Could not update database:', dbError);
      }

      setWallet({
        isConnected: false,
        tonBalance: 0,
        usdtBalance: 0,
        isLoading: false
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const withdrawUSDT = async (amount: number, recipientAddress?: string) => {
    if (!wallet.isConnected || !wallet.address) {
      return { success: false, error: 'Wallet not connected' };
    }

    const targetAddress = recipientAddress || wallet.address;
    
    try {
      // Create withdrawal request in database first
      const { error: withdrawalError } = await supabase
        .from('withdrawals')
        .insert({
          user_id: userId,
          amount,
          currency: 'USDT',
          wallet_address: targetAddress,
          status: 'pending'
        });

      if (withdrawalError) {
        console.warn('Could not create withdrawal record:', withdrawalError);
      }

      // Send USDT transaction
      const result = await sendUSDTTransaction(
        amount, 
        targetAddress, 
        `BEARCRYPTO withdrawal: ${amount} USDT`
      );

      if (result.success) {
        // Update withdrawal status
        try {
          await supabase
            .from('withdrawals')
            .update({ 
              status: 'completed',
              processed_at: new Date().toISOString(),
              transaction_hash: result.transactionHash
            })
            .eq('user_id', userId)
            .eq('amount', amount)
            .eq('status', 'pending');
        } catch (dbError) {
          console.warn('Could not update withdrawal status:', dbError);
        }

        // Update balance
        await updateBalance();
        
        return { 
          success: true, 
          transactionHash: result.transactionHash,
          message: 'USDT withdrawal successful'
        };
      } else {
        // Update withdrawal status to failed
        try {
          await supabase
            .from('withdrawals')
            .update({ status: 'failed' })
            .eq('user_id', userId)
            .eq('amount', amount)
            .eq('status', 'pending');
        } catch (dbError) {
          console.warn('Could not update withdrawal status:', dbError);
        }

        throw new Error(result.error);
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return {
    wallet,
    connect,
    disconnect,
    withdrawUSDT,
    updateBalance
  };
};