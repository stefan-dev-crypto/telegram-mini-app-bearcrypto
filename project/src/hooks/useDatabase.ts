import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface DatabaseUser {
  id: string;
  telegram_id: string;
  username: string;
  level: number;
  energy: number;
  max_energy: number;
  points: number;
  total_points: number;
  referrals: number;
  wallet_address: string | null;
  ton_balance: number;
  usdt_balance: number;
  last_claim: string;
  streak: number;
  spin_count: number;
  ads_watched_energy: number;
  ads_watched_points: number;
  ads_watched_usdt: number;
  subscription_type: string;
  referral_code: string;
  created_at: string;
  updated_at: string;
}

export const useDatabase = (telegramUserId: string) => {
  const [user, setUser] = useState<DatabaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize or load user from database
  const initializeUser = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Skip if Supabase is not configured
      if (!isSupabaseConfigured()) {
        console.log('Supabase not configured, using local fallback');
        createLocalUser();
        return;
      }

      // Use edge function for user sync
      const { data, error } = await supabase.functions.invoke('user-sync', {
        body: {
          action: 'get',
          telegram_id: telegramUserId
        }
      });

      if (error) {
        console.warn('Edge function not available, using direct database access');
        createLocalUser();
        return;
      }

      if (data.success) {
        setUser(data.user);
      } else {
        throw new Error(data.error || 'Failed to initialize user');
      }

    } catch (err) {
      console.error('Database error:', err);
      setError(err.message);
      createLocalUser();
    } finally {
      setIsLoading(false);
    }
  };

  // Direct database access fallback
  const initializeUserDirect = async () => {
    try {
      // Check if user exists
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramUserId)
        .maybeSingle();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (existingUser) {
        setUser(existingUser);
      } else {
        // Create new user
        const newUser = {
          telegram_id: telegramUserId,
          username: `BearMiner${Math.random().toString(36).substr(2, 6)}`,
          level: 1,
          energy: 1000,
          max_energy: 1000,
          points: 25000,
          total_points: 25000,
          referrals: 0,
          wallet_address: null,
          ton_balance: 10,
          usdt_balance: 0,
          last_claim: new Date().toISOString(),
          streak: 0,
          spin_count: 8,
          ads_watched_energy: 0,
          ads_watched_points: 0,
          ads_watched_usdt: 0,
          subscription_type: 'none',
          referral_code: `BEAR${Math.random().toString(36).substr(2, 6).toUpperCase()}`
        };

        const { data: createdUser, error: createError } = await supabase
          .from('users')
          .insert(newUser)
          .select()
          .single();

        if (createError) {
          throw createError;
        }

        setUser(createdUser);
      }
    } catch (err) {
      console.error('Direct database access failed:', err);
      createLocalUser();
    }
  };

  // Create local fallback user
  const createLocalUser = () => {
    const fallbackUser = {
      id: telegramUserId,
      telegram_id: telegramUserId,
      username: `BearMiner${Math.random().toString(36).substr(2, 6)}`,
      level: 1,
      energy: 1000,
      max_energy: 1000,
      points: 25000,
      total_points: 25000,
      referrals: 0,
      wallet_address: null,
      ton_balance: 10,
      usdt_balance: 0,
      last_claim: new Date().toISOString(),
      streak: 0,
      spin_count: 8,
      ads_watched_energy: 0,
      ads_watched_points: 0,
      ads_watched_usdt: 0,
      subscription_type: 'none',
      referral_code: `BEAR${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    setUser(fallbackUser);
    setError(null);
  };

  // Update user data in database
  const updateUser = async (updates: Partial<DatabaseUser>) => {
    if (!user) return;

    try {
      // Skip if Supabase is not configured
      if (!isSupabaseConfigured()) {
        setUser(prev => prev ? { ...prev, ...updates } : null);
        return;
      }

      // Try edge function first
      const { data, error } = await supabase.functions.invoke('user-sync', {
        body: {
          action: 'update',
          telegram_id: telegramUserId,
          user_data: updates
        }
      });

      if (error) {
        // Fallback to direct database update
        const { error: directError } = await supabase
          .from('users')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('telegram_id', telegramUserId);

        if (directError) {
          console.warn('Database update failed:', directError);
        }
      }

      // Always update local state
      setUser(prev => prev ? { ...prev, ...updates } : null);

    } catch (err) {
      console.warn('Database update error:', err);
      // Still update local state even if database fails
      setUser(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  // Get withdrawal history
  const getWithdrawals = async () => {
    if (!user) return [];

    try {
      if (!isSupabaseConfigured()) return [];

      const { data, error } = await supabase.functions.invoke('withdrawal-processor', {
        body: {
          action: 'history',
          user_telegram_id: telegramUserId
        }
      });

      if (error) {
        // Fallback to direct query
        const { data: directData, error: directError } = await supabase
          .from('withdrawals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (directError) throw directError;
        return directData || [];
      }

      return data.history || [];
    } catch (err) {
      console.error('Error fetching withdrawals:', err);
      return [];
    }
  };

  // Request withdrawal
  const requestWithdrawal = async (amount: number, currency: string, walletAddress: string) => {
    if (!user) return { success: false, error: 'User not found' };

    try {
      if (!isSupabaseConfigured()) {
        return { success: false, error: 'Database not configured' };
      }

      const { data, error } = await supabase.functions.invoke('withdrawal-processor', {
        body: {
          action: 'request',
          user_telegram_id: telegramUserId,
          amount,
          currency,
          wallet_address: walletAddress
        }
      });

      if (error) throw error;

      if (data.success) {
        // Update local balance
        const balanceUpdate = currency === 'USDT' 
          ? { usdt_balance: user.usdt_balance - (amount * 1000) }
          : { ton_balance: user.ton_balance - amount };

        setUser(prev => prev ? { ...prev, ...balanceUpdate } : null);
      }

      return data;
    } catch (err) {
      console.error('Withdrawal request error:', err);
      return { success: false, error: err.message };
    }
  };

  // Initialize user on mount
  useEffect(() => {
    if (telegramUserId) {
      initializeUser();
    }
  }, [telegramUserId]);

  return {
    user,
    isLoading,
    error,
    updateUser,
    getWithdrawals,
    requestWithdrawal,
    refreshUser: initializeUser
  };
};