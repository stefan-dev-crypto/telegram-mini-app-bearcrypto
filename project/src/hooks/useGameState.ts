import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface GameState {
  userId: string;
  username: string;
  level: number;
  energy: number;
  maxEnergy: number;
  points: number;
  totalPoints: number;
  referrals: number;
  walletAddress: string | null;
  tonBalance: number;
  usdtBalance: number;
  lastClaim: string;
  streak: number;
  spinCount: number;
  adsWatchedEnergy: number;
  adsWatchedPoints: number;
  adsWatchedUsdt: number;
  subscriptionType: string;
  referralCode: string;
}

export const useGameState = (telegramId: string) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize or load user data
  const initializeUser = async () => {
    try {
      setIsLoading(true);
      
      // Check if user exists
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramId)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      if (existingUser) {
        // User exists, load their data
        setGameState(existingUser);
      } else {
        // Create new user
        const newUser = {
          telegram_id: telegramId,
          username: `BearUser${Math.random().toString(36).substr(2, 6)}`,
          level: 1,
          energy: 1000,
          max_energy: 1000,
          points: 0,
          total_points: 0,
          referrals: 0,
          wallet_address: null,
          ton_balance: 10, // Give new users 10 TON to start betting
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

        try {
          const { data: createdUser, error: createError } = await supabase
            .from('users')
            .insert(newUser)
            .select()
            .single();

          if (createError) throw createError;
          setGameState(createdUser);
        } catch (createErr) {
          // If user creation fails, use local state
          console.warn('Could not create user in database, using local state:', createErr);
          setGameState({ ...newUser, id: telegramId });
        }
      }
    } catch (err) {
      // If database is not available, create a local user
      console.warn('Database not available, using local state:', err);
      const localUser = {
        id: telegramId,
        userId: telegramId,
        telegram_id: telegramId,
        username: `BearUser${Math.random().toString(36).substr(2, 6)}`,
        level: 1,
        energy: 1000,
        maxEnergy: 1000,
        max_energy: 1000,
        points: 0,
        totalPoints: 0,
        total_points: 0,
        referrals: 0,
        walletAddress: null,
        wallet_address: null,
        tonBalance: 10,
        ton_balance: 10,
        usdtBalance: 0,
        usdt_balance: 0,
        lastClaim: new Date().toISOString(),
        last_claim: new Date().toISOString(),
        streak: 0,
        spinCount: 8,
        spin_count: 8,
        adsWatchedEnergy: 0,
        ads_watched_energy: 0,
        adsWatchedPoints: 0,
        ads_watched_points: 0,
        adsWatchedUsdt: 0,
        ads_watched_usdt: 0,
        subscriptionType: 'none',
        subscription_type: 'none',
        referralCode: `BEAR${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        referral_code: `BEAR${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      };
      setGameState(localUser);
      setError(null); // Clear error since we have fallback data
    } finally {
      setIsLoading(false);
    }
  };

  // Update user data in database
  const updateGameState = async (updates: Partial<GameState>) => {
    if (!gameState) return;

    try {
      // Try to update in database first
      const { error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', gameState.id);

      if (error) {
        console.warn('Could not update database, using local state:', error);
      }

      // Always update local state
      setGameState(prev => prev ? { ...prev, ...updates } : null);
    } catch (err) {
      console.warn('Database update failed, using local state:', err);
      // Still update local state even if database fails
      setGameState(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  // Tap bear function
  const tapBear = async () => {
    if (!gameState || gameState.energy <= 0) return false;

    const pointsPerTap = gameState.level;
    const energyPerTap = 1;

    const updates = {
      points: gameState.points + pointsPerTap,
      total_points: gameState.totalPoints + pointsPerTap,
      energy: gameState.energy - energyPerTap
    };

    await updateGameState(updates);
    return true;
  };

  // Claim daily reward
  const claimDailyReward = async () => {
    if (!gameState) return false;

    const lastClaim = new Date(gameState.lastClaim);
    const now = new Date();
    const timeDiff = now.getTime() - lastClaim.getTime();
    const hoursDiff = timeDiff / (1000 * 3600);

    if (hoursDiff < 24) return false; // Can't claim yet

    const reward = 1000 * gameState.level;
    const updates = {
      points: gameState.points + reward,
      total_points: gameState.totalPoints + reward,
      streak: hoursDiff < 48 ? gameState.streak + 1 : 1,
      last_claim: now.toISOString()
    };

    await updateGameState(updates);
    return true;
  };

  // Watch ad for energy
  const watchAdEnergy = async () => {
    if (!gameState || gameState.adsWatchedEnergy >= 18) return false;

    const updates = {
      energy: Math.min(gameState.energy + 10, gameState.maxEnergy),
      ads_watched_energy: gameState.adsWatchedEnergy + 1
    };

    await updateGameState(updates);
    return true;
  };

  // Watch ad for points
  const watchAdPoints = async () => {
    if (!gameState || gameState.adsWatchedPoints >= 18) return false;

    const updates = {
      points: gameState.points + 500,
      total_points: gameState.totalPoints + 500,
      ads_watched_points: gameState.adsWatchedPoints + 1
    };

    await updateGameState(updates);
    return true;
  };

  // Watch ad for USDT
  const watchAdUsdt = async () => {
    if (!gameState || gameState.adsWatchedUsdt >= 18) return false;

    const updates = {
      usdt_balance: gameState.usdtBalance + 38,
      ads_watched_usdt: gameState.adsWatchedUsdt + 1
    };

    await updateGameState(updates);
    return true;
  };

  // Spin wheel
  const spinWheel = async (reward: any) => {
    if (!gameState || gameState.spinCount <= 0) return false;

    let updates: any = {
      spin_count: gameState.spinCount - 1
    };

    // Apply reward based on type
    switch (reward.type) {
      case 'points':
        updates.points = gameState.points + reward.amount;
        updates.total_points = gameState.totalPoints + reward.amount;
        break;
      case 'energy':
        updates.energy = Math.min(gameState.energy + reward.amount, gameState.maxEnergy);
        break;
      case 'ton':
        updates.ton_balance = gameState.tonBalance + reward.amount;
        break;
      case 'usdt':
        updates.usdt_balance = gameState.usdtBalance + reward.amount;
        break;
      case 'spins':
        updates.spin_count = Math.min(gameState.spinCount + reward.amount - 1, 8);
        break;
    }

    await updateGameState(updates);
    return true;
  };

  // Place prediction bet
  const placePredictionBet = async (predictionId: string, side: 'yes' | 'no', amount: number) => {
    if (!gameState || gameState.tonBalance < amount) return false;

    const updates = {
      ton_balance: gameState.tonBalance - amount
    };

    await updateGameState(updates);
    return true;
  };

  useEffect(() => {
    if (telegramId) {
      initializeUser();
    }
  }, [telegramId]);

  return {
    gameState,
    isLoading,
    error,
    tapBear,
    claimDailyReward,
    watchAdEnergy,
    watchAdPoints,
    watchAdUsdt,
    spinWheel,
    placePredictionBet,
    updateGameState
  };
};