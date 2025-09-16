import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface LeaderboardEntry {
  id: string;
  username: string;
  total_points: number;
  ton_balance: number;
  level: number;
  referrals: number;
  rank: number;
}

export const useLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      // Skip if Supabase is not configured
      if (!isSupabaseConfigured()) {
        setLeaderboard([]);
        return;
      }

      const { data, error } = await supabase
        .from('users')
        .select('id, username, total_points, ton_balance, level, referrals')
        .order('total_points', { ascending: false })
        .limit(100);

      if (error) throw error;

      const leaderboardWithRanks = data.map((user, index) => ({
        ...user,
        rank: index + 1
      }));

      setLeaderboard(leaderboardWithRanks);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getUserRank = async (userId: string) => {
    try {
      // Skip if Supabase is not configured
      if (!isSupabaseConfigured()) {
        setUserRank(0);
        return;
      }

      const { data, error } = await supabase
        .from('users')
        .select('total_points')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error getting user rank:', error);
        return;
      }

      if (!data) {
        setUserRank(0);
        return;
      }

      const { count } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gt('total_points', data.total_points);

      setUserRank((count || 0) + 1);
    } catch (error) {
      console.error('Error getting user rank:', error);
      setUserRank(0);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return {
    leaderboard,
    userRank,
    isLoading,
    fetchLeaderboard,
    getUserRank
  };
};