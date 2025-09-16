import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface SubscriptionState {
  type: 'none' | 'premium' | 'vip';
  isActive: boolean;
  expiresAt: string | null;
  benefits: {
    extraEnergy: number;
    bonusPoints: number;
    extraSpins: number;
    adMultiplier: number;
  };
}

export const useSubscription = (userId: string) => {
  const [subscription, setSubscription] = useState<SubscriptionState>({
    type: 'none',
    isActive: false,
    expiresAt: null,
    benefits: {
      extraEnergy: 0,
      bonusPoints: 0,
      extraSpins: 0,
      adMultiplier: 1
    }
  });

  const [isLoading, setIsLoading] = useState(false);

  // Get subscription benefits based on type
  const getSubscriptionBenefits = (type: string) => {
    switch (type) {
      case 'premium':
        return {
          extraEnergy: 500,
          bonusPoints: 2,
          extraSpins: 3,
          adMultiplier: 1.5
        };
      case 'vip':
        return {
          extraEnergy: 1000,
          bonusPoints: 3,
          extraSpins: 5,
          adMultiplier: 2
        };
      default:
        return {
          extraEnergy: 0,
          bonusPoints: 1,
          extraSpins: 0,
          adMultiplier: 1
        };
    }
  };

  // Load subscription status
  const loadSubscription = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('subscription_type')
        .eq('id', userId)
        .single();

      if (error) throw error;

      const subscriptionType = data.subscription_type || 'none';
      const benefits = getSubscriptionBenefits(subscriptionType);

      setSubscription({
        type: subscriptionType as any,
        isActive: subscriptionType !== 'none',
        expiresAt: null, // For demo, no expiration
        benefits
      });
    } catch (error) {
      console.error('Error loading subscription:', error);
    }
  };

  // Upgrade subscription
  const upgradeSubscription = async (newType: 'premium' | 'vip') => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ subscription_type: newType })
        .eq('id', userId);

      if (error) throw error;

      const benefits = getSubscriptionBenefits(newType);
      setSubscription({
        type: newType,
        isActive: true,
        expiresAt: null,
        benefits
      });

      return { success: true };
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  // Cancel subscription
  const cancelSubscription = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ subscription_type: 'none' })
        .eq('id', userId);

      if (error) throw error;

      setSubscription({
        type: 'none',
        isActive: false,
        expiresAt: null,
        benefits: getSubscriptionBenefits('none')
      });

      return { success: true };
    } catch (error) {
      console.error('Error canceling subscription:', error);
      return { success: false, error: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      loadSubscription();
    }
  }, [userId]);

  return {
    subscription,
    isLoading,
    upgradeSubscription,
    cancelSubscription,
    loadSubscription
  };
};