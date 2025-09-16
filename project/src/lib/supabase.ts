import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Use placeholder values if not configured yet
const defaultUrl = 'https://placeholder.supabase.co';
const defaultKey = 'placeholder-anon-key';

export const supabase = createClient(
  supabaseUrl || defaultUrl, 
  supabaseAnonKey || defaultKey
);

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return supabaseUrl && 
         supabaseAnonKey && 
         supabaseUrl !== defaultUrl && 
         supabaseAnonKey !== defaultKey;
};

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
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
        };
        Insert: {
          id?: string;
          telegram_id: string;
          username: string;
          level?: number;
          energy?: number;
          max_energy?: number;
          points?: number;
          total_points?: number;
          referrals?: number;
          wallet_address?: string | null;
          ton_balance?: number;
          usdt_balance?: number;
          last_claim?: string;
          streak?: number;
          spin_count?: number;
          ads_watched_energy?: number;
          ads_watched_points?: number;
          ads_watched_usdt?: number;
          subscription_type?: string;
          referral_code?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          telegram_id?: string;
          username?: string;
          level?: number;
          energy?: number;
          max_energy?: number;
          points?: number;
          total_points?: number;
          referrals?: number;
          wallet_address?: string | null;
          ton_balance?: number;
          usdt_balance?: number;
          last_claim?: string;
          streak?: number;
          spin_count?: number;
          ads_watched_energy?: number;
          ads_watched_points?: number;
          ads_watched_usdt?: number;
          subscription_type?: string;
          referral_code?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      withdrawals: {
        Row: {
          id: string;
          user_id: string;
          amount: number;
          currency: string;
          wallet_address: string;
          status: string;
          created_at: string;
          processed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          amount: number;
          currency: string;
          wallet_address: string;
          status?: string;
          created_at?: string;
          processed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          amount?: number;
          currency?: string;
          wallet_address?: string;
          status?: string;
          created_at?: string;
          processed_at?: string | null;
        };
      };
    };
  };
}