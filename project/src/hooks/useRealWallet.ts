import { useState, useEffect } from 'react';
import { tonConnect, connectWallet, disconnectWallet, sendTonPayment, getWalletBalance } from '../lib/tonConnect';
import { supabase } from '../lib/supabase';

export interface RealWalletState {
  isConnected: boolean;
  address: string | null;
  balance: number;
  isLoading: boolean;
}

export const useRealWallet = (userId: string) => {
  const [wallet, setWallet] = useState<RealWalletState>({
    isConnected: false,
    address: null,
    balance: 0,
    isLoading: false
  });

  // Check wallet connection status
  useEffect(() => {
    const checkConnection = () => {
      if (tonConnect.wallet) {
        setWallet(prev => ({
          ...prev,
          isConnected: true,
          address: tonConnect.wallet?.account.address || null
        }));
        updateBalance();
      }
    };

    checkConnection();
    
    // Listen for wallet connection changes
    const unsubscribe = tonConnect.onStatusChange(checkConnection);
    
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const updateBalance = async () => {
    const result = await getWalletBalance();
    if (result.success) {
      setWallet(prev => ({ ...prev, balance: result.balance }));
    }
  };

  const connect = async () => {
    setWallet(prev => ({ ...prev, isLoading: true }));
    
    try {
      const result = await connectWallet();
      
      if (result.success && result.wallet) {
        const address = result.wallet.account.address;
        
        // Update user wallet address in database
        await supabase
          .from('users')
          .update({ wallet_address: address })
          .eq('id', userId);

        setWallet(prev => ({
          ...prev,
          isConnected: true,
          address,
          isLoading: false
        }));

        await updateBalance();
        return { success: true };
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
      await supabase
        .from('users')
        .update({ wallet_address: null })
        .eq('id', userId);

      setWallet({
        isConnected: false,
        address: null,
        balance: 0,
        isLoading: false
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const paySubscription = async (subscriptionType: 'premium' | 'vip') => {
    const amount = subscriptionType === 'premium' ? 1 : 2; // 1 TON for premium, 2 TON for VIP
    
    try {
      if (!wallet.isConnected) {
        return { success: false, error: 'Wallet not connected', needsConnection: true };
      }

      if (wallet.balance < amount) {
        return { success: false, error: 'Insufficient balance' };
      }

      const result = await sendTonPayment(amount, `BearCrypto ${subscriptionType} subscription`);
      
      if (result.success) {
        // Update user subscription in database
        await supabase
          .from('users')
          .update({ subscription_type: subscriptionType })
          .eq('id', userId);

        await updateBalance();
        return { success: true };
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const withdrawUSDT = async (amount: number, walletAddress: string) => {
    try {
      // Create withdrawal request
      const { error: withdrawalError } = await supabase
        .from('withdrawals')
        .insert({
          user_id: userId,
          amount,
          currency: 'USDT',
          wallet_address: walletAddress,
          status: 'pending'
        });

      if (withdrawalError) throw withdrawalError;

      // Update user USDT balance
      const { data: userData } = await supabase
        .from('users')
        .select('usdt_balance')
        .eq('id', userId)
        .single();

      if (userData) {
        await supabase
          .from('users')
          .update({ usdt_balance: userData.usdt_balance - (amount * 10000) })
          .eq('id', userId);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return {
    wallet,
    connect,
    disconnect,
    paySubscription,
    withdrawUSDT,
    updateBalance
  };
};