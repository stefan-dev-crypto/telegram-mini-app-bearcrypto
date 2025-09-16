import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface Prediction {
  id: string;
  title: string;
  description: string;
  end_date: string;
  yes_price: number;
  no_price: number;
  total_pool: number;
  traders: number;
  category: string;
  trending: boolean;
  featured: boolean;
  status: string;
  created_at: string;
}

export interface Bet {
  id: string;
  user_id: string;
  prediction_id: string;
  side: 'yes' | 'no';
  amount: number;
  potential_win: number;
  status: string;
  created_at: string;
}

export const usePredictionMarket = (userTelegramId: string) => {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [userBets, setUserBets] = useState<Bet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch predictions from Supabase Edge Function
  const fetchPredictions = async () => {
    try {
      // For now, use direct database query until edge functions are deployed
      const { data, error } = await supabase
        .from('predictions')
        .select('*')
        .eq('status', 'active')
        .order('featured', { ascending: false })
        .order('trending', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setPredictions(data || []);
    } catch (err) {
      console.error('Error fetching predictions:', err);
      // If tables don't exist yet, use mock data
      if (err.message?.includes('does not exist')) {
        setPredictions([
          {
            id: '1',
            title: '🚀 Bitcoin to reach $120,000 by March 2025?',
            description: 'Will Bitcoin break the $120K barrier in Q1 2025?',
            end_date: '2025-03-31T23:59:59Z',
            yes_price: 0.65,
            no_price: 0.35,
            total_pool: 1247.8,
            traders: 2949,
            category: 'crypto',
            trending: true,
            featured: true,
            status: 'active',
            created_at: new Date().toISOString()
          },
          {
            id: '2',
            title: '💎 TON to reach $10 by end of 2025?',
            description: 'Will TON achieve the $10 milestone this year?',
            end_date: '2025-12-31T23:59:59Z',
            yes_price: 0.42,
            no_price: 0.58,
            total_pool: 892.3,
            traders: 1876,
            category: 'ton',
            trending: true,
            featured: false,
            status: 'active',
            created_at: new Date().toISOString()
          }
        ]);
      } else {
        setError(err.message);
      }
    }
  };

  // Fetch user's bets
  const fetchUserBets = async () => {
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('telegram_id', userTelegramId)
        .single();

      if (userData) {
        const { data: bets, error } = await supabase
          .from('bets')
          .select('*')
          .eq('user_id', userData.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setUserBets(bets || []);
      }
    } catch (err) {
      console.error('Error fetching user bets:', err);
    }
  };

  // Place a bet
  const placeBet = async (predictionId: string, amount: number, side: 'yes' | 'no') => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.functions.invoke('place-bet', {
        method: 'POST',
        body: {
          prediction_id: predictionId,
          side,
          amount,
          user_telegram_id: userTelegramId
        }
      });

      if (error) throw error;

      if (data.success) {
        // Refresh predictions and user bets
        await Promise.all([fetchPredictions(), fetchUserBets()]);
        
        return {
          success: true,
          bet: data.bet,
          new_balance: data.new_balance,
          potential_win: data.potential_win
        };
      } else {
        throw new Error(data.error || 'Failed to place bet');
      }
    } catch (err) {
      console.error('Error placing bet:', err);
      return {
        success: false,
        error: err.message
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new prediction (admin function)
  const createPrediction = async (title: string, description: string, endDate: string, category: string = 'crypto') => {
    try {
      const { data, error } = await supabase.functions.invoke('predictions', {
        method: 'POST',
        body: {
          title,
          description,
          end_date: endDate,
          category,
          trending: false,
          featured: false
        }
      });

      if (error) throw error;

      // Refresh predictions
      await fetchPredictions();
      
      return { success: true, prediction: data.prediction };
    } catch (err) {
      console.error('Error creating prediction:', err);
      return { success: false, error: err.message };
    }
  };

  // Calculate potential win for a bet
  const calculatePotentialWin = (prediction: Prediction, side: 'yes' | 'no', amount: number) => {
    const price = side === 'yes' ? prediction.yes_price : prediction.no_price;
    return amount / price;
  };

  // Get user's bet on a specific prediction
  const getUserBetOnPrediction = (predictionId: string) => {
    return userBets.find(bet => bet.prediction_id === predictionId);
  };

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      setIsLoading(true);
      await Promise.all([fetchPredictions(), fetchUserBets()]);
      setIsLoading(false);
    };

    if (userTelegramId) {
      initializeData();
    }
  }, [userTelegramId]);

  return {
    predictions,
    userBets,
    isLoading,
    error,
    placeBet,
    createPrediction,
    calculatePotentialWin,
    getUserBetOnPrediction,
    refreshData: () => Promise.all([fetchPredictions(), fetchUserBets()])
  };
};