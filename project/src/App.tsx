import React, { useState, useEffect } from 'react';
import { 
  TrendingUp,
  Zap,
  Crown,
  Trophy,
  Copy,
  CheckCircle,
  Volume2,
  Vibrate,
  Download,
  ExternalLink,
  Wallet,
  LogOut,
  Calendar,
  X,
  Users,
  Settings,
  Gift,
  Home,
  Target,
  Camera,
  Edit3,
  Star,
  Gem,
  Rocket,
  Medal,
  Shield,
  Sparkles
} from 'lucide-react';
import { LuckySpin } from './components/LuckySpin';
import { EarnPage } from './components/EarnPage';
import { PredictionMarket } from './components/PredictionMarket';
import { TelegramAds } from './components/TelegramAds';
import { ReferralSystem } from './components/ReferralSystem';
import { WalletSystem } from './components/WalletSystem';
import { TokenAllocation } from './components/TokenAllocation';
import { useLeaderboard } from './hooks/useLeaderboard';
import { SettingsPage } from './components/SettingsPage';
import { FriendsPage } from './components/FriendsPage';
import { AdminSetup } from './components/AdminSetup';
import { initializeTonConnect } from './lib/tonConnect';
import { useDatabase } from './hooks/useDatabase';
import { supabase } from './lib/supabase';

interface User {
  id: string;
  level: number;
  energy: number;
  maxEnergy: number;
  points: number;
  totalPoints: number;
  referrals: number;
  isSubscriber: boolean;
  subscriptionType: 'none' | 'monthly' | 'lifetime';
  walletConnected: boolean;
  walletAddress?: string;
  usdtBalance: number;
  tonBalance: number;
  lastClaim: number;
  streak: number;
  spinCount: number;
  maxSpinCount: number;
  adsWatchedEnergy: number;
  adsWatchedPoints: number;
  adsWatchedUsdt: number;
  adsWatchedSpin: number;
  lastSpinReset: number;
  miningActive: boolean;
  adPointsDoubler: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  referralCode: string;
  dailyBonus: number;
  lastLogin: number;
  dailyLoginStreak: number;
  lastDailyLogin: number;
  dailyLoginCalendar: boolean[];
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [copied, setCopied] = useState(false);
  const [showDailyCalendar, setShowDailyCalendar] = useState(false);
  const { leaderboard, userRank, getUserRank } = useLeaderboard();
  
  // Get Telegram user ID (in production, this would come from Telegram WebApp)
  const telegramUserId = '1004008616'; // Lord_Boffin's Telegram ID
  
  // Use database hook for real data persistence
  const { 
    user: dbUser, 
    updateUser: updateDbUser, 
    isLoading: dbLoading,
    error: dbError 
  } = useDatabase(telegramUserId);
  
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('bearcrypto_user');
    if (saved) {
      const userData = JSON.parse(saved);
      // Fix invalid UUID - if ID is not a valid UUID, generate a new one
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(userData.id)) {
        userData.id = crypto.randomUUID();
      }
      // Reset daily spins if it's a new day
      const lastReset = userData.lastSpinReset || 0;
      const now = Date.now();
      const oneDayMs = 24 * 60 * 60 * 1000;
      if (now - lastReset >= oneDayMs) {
        userData.spinCount = 3; // Daily free spins
        userData.adsWatchedSpin = 0; // Reset ad spins
        userData.lastSpinReset = now;
      }
      // Add telegramId for admin check
      userData.telegramId = telegramUserId;
      console.log('User loaded with Telegram ID:', userData.telegramId);
      return userData;
    }
    return {
      id: crypto.randomUUID(),
      telegramId: telegramUserId,
      telegram_id: telegramUserId, // Also set this for consistency
      level: 1, // FIXED: Starting at level 1
      energy: 150,
      maxEnergy: 300,
      points: 25000,
      totalPoints: 25000,
      referrals: 0,
      isSubscriber: false,
      subscriptionType: 'none',
      walletConnected: false, // FIXED: Not auto-connected
      usdtBalance: 0,
      tonBalance: 0, // Start with 0 TON - only get balance when wallet connected
      lastClaim: 0,
      streak: 3,
      spinCount: 3,
      maxSpinCount: 8,
      adsWatchedEnergy: 0, // FIXED: Starting at 0
      adsWatchedPoints: 0, // FIXED: Starting at 0
      adsWatchedUsdt: 0, // FIXED: Starting at 0
      miningActive: true,
      adPointsDoubler: false,
      soundEnabled: true,
      hapticsEnabled: true,
      referralCode: 'BEAR' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      dailyBonus: 0,
      lastLogin: 0,
      dailyLoginStreak: 1,
      lastDailyLogin: Date.now() - (25 * 60 * 60 * 1000), // 25 hours ago so user can claim today
      dailyLoginCalendar: new Array(30).fill(false),
      adsWatchedSpin: 0,
      lastSpinReset: Date.now()
    };
  });

  // Save user data to localStorage
  useEffect(() => {
    localStorage.setItem('bearcrypto_user', JSON.stringify(user));
    getUserRank(user.id);
    
    // Sync with database if available
    if (dbUser && !dbLoading) {
      updateDbUser({
        level: user.level,
        energy: user.energy,
        max_energy: user.maxEnergy,
        points: user.points,
        total_points: user.totalPoints,
        referrals: user.referrals,
        ton_balance: user.tonBalance,
        usdt_balance: user.usdtBalance,
        last_claim: new Date(user.lastClaim).toISOString(),
        streak: user.streak,
        spin_count: user.spinCount,
        ads_watched_energy: user.adsWatchedEnergy,
        ads_watched_points: user.adsWatchedPoints,
        ads_watched_usdt: user.adsWatchedUsdt,
        subscription_type: user.subscriptionType,
        wallet_address: user.walletAddress
      });
    }
  }, [user, getUserRank]);

  // Initialize TonConnect on app start
  useEffect(() => {
    initializeTonConnect();
  }, []);
  // Splash screen timer
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const canClaim = Date.now() - user.lastClaim >= 12 * 60 * 60 * 1000;
  const timeUntilClaim = Math.max(0, 12 * 60 * 60 * 1000 - (Date.now() - user.lastClaim));

  // FIXED: Proper upgrade costs using energy
  const UPGRADE_COSTS = [0, 50, 100, 150, 200, 250, 300, 350, 400, 450];
  const upgradeCost = UPGRADE_COSTS[user.level] || 500;

  // Mining claim handler
  const handleMiningClaim = (multiplier: number = 1) => {
    if (!canClaim && user.lastClaim > 0) return;
    
    const MINING_LEVELS = [
      { level: 1, pointsPerDay: 5000 },
      { level: 2, pointsPerDay: 6000 },
      { level: 3, pointsPerDay: 7000 },
      { level: 4, pointsPerDay: 8500 },
      { level: 5, pointsPerDay: 11000 },
      { level: 6, pointsPerDay: 13000 },
      { level: 7, pointsPerDay: 16000 },
      { level: 8, pointsPerDay: 20000 },
      { level: 9, pointsPerDay: 25000 },
      { level: 10, pointsPerDay: 31000 }
    ];

    const currentLevel = MINING_LEVELS.find(l => l.level === user.level) || MINING_LEVELS[0];
    const basePoints = currentLevel.pointsPerDay;
    const bonusMultiplier = user.subscriptionType === 'lifetime' ? 1.5 : 
                           user.subscriptionType === 'monthly' ? 1.4 : 1;
    const finalPoints = Math.floor(basePoints * bonusMultiplier * multiplier);
    
    setUser(prev => ({
      ...prev,
      points: prev.points + finalPoints,
      totalPoints: prev.totalPoints + finalPoints,
      tonBalance: prev.walletConnected ? (prev.totalPoints + finalPoints) / 18000 : 0,
      lastClaim: Date.now(),
      streak: prev.streak + 1,
      adPointsDoubler: false
    }));

    if (user.soundEnabled && 'vibrate' in navigator) {
      navigator.vibrate(200);
    }
  };

  // FIXED: Upgrade handler using energy
  const handleUpgrade = () => {
    if (user.level >= 10 || user.energy < upgradeCost) return;
    
    setUser(prev => ({
      ...prev,
      level: prev.level + 1,
      energy: prev.energy - upgradeCost,
      maxEnergy: prev.maxEnergy + 50
    }));
  };

  // Watch ad for energy
  const handleWatchAdEnergy = () => {
    if (user.adsWatchedEnergy >= 18) return;
    
    setUser(prev => ({
      ...prev,
      energy: prev.energy + 10,
      adsWatchedEnergy: prev.adsWatchedEnergy + 1
    }));
  };

  // Watch ad for points
  const handleWatchAdPoints = () => {
    if (user.adsWatchedPoints >= 18) return;
    
    setUser(prev => ({
      ...prev,
      points: prev.points + 500,
      totalPoints: prev.totalPoints + 500,
      tonBalance: prev.walletConnected ? (prev.totalPoints + 500) / 18000 : 0,
      adsWatchedPoints: prev.adsWatchedPoints + 1
    }));
  };

  // Watch ad for USDT
  const handleWatchAdUsdt = () => {
    if (user.adsWatchedUsdt >= 18) return;
    
    setUser(prev => ({
      ...prev,
      points: prev.points + 38,
      totalPoints: prev.totalPoints + 38,
      tonBalance: prev.walletConnected ? (prev.totalPoints + 38) / 18000 : 0,
      adsWatchedUsdt: prev.adsWatchedUsdt + 1
    }));
  };

  // Watch ad for 2x mining
  const handleWatchAdMining = () => {
    setUser(prev => ({
      ...prev,
      adPointsDoubler: true
    }));
  };

  const handleLuckySpin = (reward: any) => {
    if (user.spinCount <= 0) return;
    
    setUser(prev => {
      const newState = { ...prev, spinCount: prev.spinCount - 1 };
      
      if (reward.type === 'points') {
        newState.points += reward.amount;
        newState.totalPoints += reward.amount;
        newState.tonBalance = newState.walletConnected ? newState.totalPoints / 18000 : 0;
      } else if (reward.type === 'energy') {
        newState.energy = newState.energy + reward.amount;
      } else if (reward.type === 'ton') {
        newState.tonBalance += reward.amount;
      } else if (reward.type === 'usdt') {
        newState.usdtBalance += reward.amount;
      } else if (reward.type === 'spins') {
        newState.spinCount = Math.min(newState.spinCount + reward.amount, newState.maxSpinCount);
      } else if (reward.type === 'ads') {
        newState.adsWatchedEnergy = Math.max(0, newState.adsWatchedEnergy - reward.amount);
        newState.adsWatchedPoints = Math.max(0, newState.adsWatchedPoints - reward.amount);
        newState.adsWatchedUsdt = Math.max(0, newState.adsWatchedUsdt - reward.amount);
        newState.adsWatchedSpin = Math.max(0, newState.adsWatchedSpin - reward.amount);
      }
      
      return newState;
    });
  };

  // Watch ad for spin
  const handleWatchAdSpin = () => {
    if (user.adsWatchedSpin >= 5 || user.spinCount >= user.maxSpinCount) return;
    
    setUser(prev => ({
      ...prev,
      spinCount: Math.min(prev.spinCount + 1, prev.maxSpinCount),
      adsWatchedSpin: prev.adsWatchedSpin + 1
    }));
  };
  const handleSubscribe = (type: 'monthly' | 'lifetime') => {
    setUser(prev => ({
      ...prev,
      isSubscriber: true,
      subscriptionType: type
    }));
  };

  const handlePlaceBet = (predictionId: string, side: 'yes' | 'no', amount: number) => {
    if (user.tonBalance < amount) return;
    
    setUser(prev => ({
      ...prev,
      tonBalance: prev.tonBalance - amount
    }));
  };

  const handleCreatePrediction = (title: string, description: string, endDate: string) => {
    console.log('Creating prediction:', { title, description, endDate });
  };

  const handleSocialTask = (taskType: string, reward: number) => {
    setUser(prev => ({
      ...prev,
      points: prev.points + reward,
      totalPoints: prev.totalPoints + reward,
      tonBalance: prev.walletConnected ? (prev.totalPoints + reward) / 18000 : 0
    }));
  };

  const handleCopyReferral = () => {
    const referralLink = `https://t.me/bearcrypto18bot?start=${user.referralCode}`;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const canClaimDailyLogin = () => {
    const now = Date.now();
    const lastLogin = user.lastDailyLogin;
    const oneDayMs = 24 * 60 * 60 * 1000;
    return now - lastLogin >= oneDayMs;
  };

  const handleDailyLogin = () => {
    if (!canClaimDailyLogin()) return;
    
    // Simple daily reward - 100 points every day
    const dailyPoints = 100;
    
    setUser(prev => ({
      ...prev,
      points: prev.points + dailyPoints,
      totalPoints: prev.totalPoints + dailyPoints,
      dailyLoginStreak: prev.dailyLoginStreak + 1,
      lastDailyLogin: Date.now(),
      tonBalance: prev.walletConnected ? (prev.totalPoints + dailyPoints) / 18000 : 0
    }));
    
    setShowDailyCalendar(false);
    
    // Show success message
    alert(`🐻 Daily Reward Claimed!\n\n+${dailyPoints} Points\n\nCome back tomorrow for your next reward!`);
    
    // Show success feedback
    if (user.hapticsEnabled && 'vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
  };

  if (showSplash) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto mb-4 rounded-2xl overflow-hidden border-3 border-yellow-400/60 shadow-xl shadow-yellow-500/50">
            <img 
              src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg"
              alt="BearCrypto"
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-500 bg-clip-text text-transparent mb-2">
            BEARCRYPTO
          </h1>
          <p className="text-slate-300 text-lg">The Ultimate TON Mining Empire</p>
          <div className="flex justify-center space-x-4 text-2xl mt-4">
            <span>🐻</span>
            <span>💰</span>
            <span>⚡</span>
            <span>🏆</span>
          </div>
        </div>
      </div>
    );
  }

  const renderHome = () => (
    <div className="min-h-full bg-gradient-to-br from-slate-900 via-orange-900 to-red-900 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg blur-3xl animate-pulse"></div>
        <div className="absolute top-32 right-8 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-6 w-28 h-28 bg-gradient-to-br from-red-400 to-pink-500 rounded-lg blur-3xl animate-pulse delay-2000"></div>
        
        {/* Bearbrick Floating Elements */}
        <div className="absolute top-20 right-20 w-16 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg opacity-10 animate-bounce"></div>
        <div className="absolute bottom-32 right-12 w-12 h-15 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg opacity-10 animate-bounce delay-500"></div>
        <div className="absolute top-40 left-16 w-10 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg opacity-10 animate-bounce delay-1000"></div>
      </div>

      <div className="space-y-4 relative z-10">
        {/* PROFESSIONAL HEADER - Like TapCoins */}
        <div className="bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-600 p-0.5 rounded-2xl shadow-2xl">
          <div className="bg-slate-900/95 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden border-3 border-yellow-400/60 shadow-xl">
                  <img 
                    src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                    alt="BearCrypto"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white">BEARCRYPTO 🐻</h1>
                  <p className="text-sm text-yellow-400">Level {user.level} Miner</p>
                </div>
              </div>
              <button 
                onClick={handleUpgrade}
                disabled={user.level >= 10 || user.energy < upgradeCost}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all shadow-lg ${
                  user.level >= 10 
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : user.energy >= upgradeCost
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white active:scale-95 shadow-blue-500/50'
                    : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                }`}
              >
                {user.level >= 10 ? '🏆 MAX' : `⚡ Upgrade (${upgradeCost})`}
              </button>
            </div>
          </div>
        </div>

        {/* PROFESSIONAL STATS - Like TapCoins */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 border border-yellow-500/30 backdrop-blur-sm shadow-xl">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-6 h-6 rounded-full overflow-hidden">
                <img 
                  src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                  alt="Points"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-sm text-yellow-400 font-bold">POINTS</span>
            </div>
            <div className="text-xl font-bold text-white break-words">{user.points.toLocaleString()}</div>
            <div className="text-xs text-yellow-300">Total earned</div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl p-4 border border-blue-500/30 backdrop-blur-sm shadow-xl">
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-2xl">⚡</span>
              <span className="text-sm text-blue-400 font-bold">ENERGY</span>
            </div>
            <div className="text-xl font-bold text-white break-words">{user.energy}/∞</div>
            <div className="w-full bg-slate-700/50 rounded-full h-2 mt-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2 rounded-full transition-all w-full"
              ></div>
            </div>
          </div>
        </div>


        {/* MASSIVE BEAR MINING - Like Professional Apps */}
        <div className="text-center space-y-4">
          {/* MASSIVE POINTS DISPLAY */}
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-yellow-400/60 shadow-xl">
              <img 
                src="/IMG_20250905_145330_328.jpg" 
                alt="Points"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-3xl font-bold text-white break-words">{user.points.toLocaleString()}</div>
          </div>

          {/* MASSIVE BEAR IMAGE - Like TapCoins */}
          <div className="relative">
            <div className="w-64 h-64 mx-auto rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-4 border-yellow-400/60 shadow-2xl shadow-yellow-500/50 overflow-hidden">
              <img 
                src="/eb003ec68dd3dcfbb407478ba73253d0.jpg" 
                alt="Bear CEO"
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Mining Status Overlay */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-2 rounded-full shadow-xl border-2 border-emerald-400">
              <div className="text-white font-bold text-sm">
                {canClaim ? '🔥 Mining Ready!' : '⛏️ Mining...'}
              </div>
            </div>
          </div>

          {/* Energy Bar - Like TapCoins */}
          <div className="bg-gradient-to-r from-slate-800/80 to-slate-700/80 rounded-2xl p-3 border border-slate-600/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-blue-400 font-bold">⚡ {user.energy}/∞</span>
              <span className="text-xs text-slate-400">Energy</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all duration-500 w-full"
              ></div>
            </div>
          </div>

          {/* Action Buttons - Like TapCoins */}
          <div className="grid grid-cols-3 gap-3">
            <button 
              onClick={() => setShowDailyCalendar(true)}
              className={`rounded-2xl p-4 shadow-xl border active:scale-95 transition-all relative ${
                canClaimDailyLogin() 
                  ? 'bg-gradient-to-r from-emerald-500 to-green-600 border-emerald-400/50' 
                  : 'bg-gradient-to-r from-slate-600 to-slate-700 border-slate-500/50'
              }`}
            >
              {/* Notification dot when claimable */}
              {canClaimDailyLogin() && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse">
                </div>
              )}
              <div className="flex flex-col items-center justify-center space-y-1">
                <span className="text-2xl">📅</span>
                <span className="text-white font-bold text-xs">
                  {canClaimDailyLogin() ? 'Claim' : 'Daily'}
                </span>
              </div>
            </button>

            <button 
              onClick={() => setActiveTab('friends')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-4 shadow-xl border border-blue-400/50 active:scale-95 transition-all"
            >
              <div className="flex flex-col items-center justify-center space-y-1">
                <span className="text-2xl">👤</span>
                <span className="text-white font-bold text-xs">Frens</span>
              </div>
            </button>

            <button 
              onClick={handleUpgrade}
              disabled={user.level >= 10 || user.energy < upgradeCost}
              className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl p-4 shadow-xl border border-purple-400/50 active:scale-95 transition-all"
            >
              <div className="flex flex-col items-center justify-center space-y-1">
                <span className="text-2xl">🚀</span>
                <span className="text-white font-bold text-xs">Boosts</span>
              </div>
            </button>
          </div>

          {/* Mining Claim Button */}
          {canClaim ? (
            <div className="space-y-2">
              <button
                onClick={() => handleMiningClaim(user.adPointsDoubler ? 2 : 1)}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-2xl font-bold text-lg shadow-2xl active:scale-98 transition-all border-2 border-emerald-400"
              >
                🏆 Claim {user.adPointsDoubler ? '2x ' : ''}Mining Reward
              </button>
              
              {!user.adPointsDoubler && (
                <button
                  onClick={handleWatchAdMining}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-bold text-sm shadow-xl border border-blue-400/50"
                >
                  📺 BOOST x2
                </button>
              )}
            </div>
          ) : (
            <div className="bg-gradient-to-r from-slate-800/80 to-slate-700/80 rounded-2xl p-6 border border-slate-600/50">
              <div className="text-4xl mb-2">⛏️</div>
              <div className="text-white font-bold text-lg">Bear is mining...</div>
              <div className="text-yellow-400 text-sm">
                {`${Math.floor(timeUntilClaim / (60 * 60 * 1000))}:${Math.floor((timeUntilClaim % (60 * 60 * 1000)) / (60 * 1000)).toString().padStart(2, '0')}:${Math.floor((timeUntilClaim % (60 * 1000)) / 1000).toString().padStart(2, '0')}`}
              </div>
            </div>
          )}
        </div>

        {/* SOCIAL TASKS - Professional Cards */}
        <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-2xl p-4 border border-blue-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center">
            <span className="mr-2">📜</span>
            Social Tasks
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden">
                  <img src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" alt="X Bear" className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Follow on X.com</div>
                  <div className="text-xs text-blue-400">+1K points</div>
                </div>
              </div>
              <button 
                onClick={() => handleSocialTask('follow_x', 1000)}
                className="px-3 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl text-xs font-bold active:scale-95 transition-all shadow-lg"
              >
                Follow
              </button>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden">
                  <img src="/eb003ec68dd3dcfbb407478ba73253d0.jpg" alt="Telegram Bear" className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Join Telegram</div>
                  <div className="text-xs text-green-400">+500 pts</div>
                </div>
              </div>
              <button 
                onClick={() => handleSocialTask('join_telegram', 500)}
                className="px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl text-xs font-bold active:scale-95 transition-all shadow-lg"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        {/* SUBSCRIPTION PLANS - Beautiful Cards */}
        {!user.isSubscriber && (
          <div className="space-y-3">
            <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-2xl p-4 border border-blue-500/30 backdrop-blur-sm shadow-xl relative">
              <div className="absolute -top-2 left-4 bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-bold">POPULAR</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-blue-400/50">
                    <img src="/409b99d99ed273ee5dd78560087cfc3d.jpg" alt="Pro Bear" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-white">🐻 BearCrypto Pro</div>
                    <div className="text-sm text-blue-400">40% bonus • Auto-claim • $1/month</div>
                  </div>
                </div>
                <button
                  onClick={() => handleSubscribe('monthly')}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold active:scale-95 transition-all shadow-lg"
                >
                  💳 Subscribe
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 rounded-2xl p-4 border border-yellow-500/30 backdrop-blur-sm shadow-xl relative">
              <div className="absolute -top-2 left-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-yellow-900 text-xs px-3 py-1 rounded-full font-bold">👑 VIP</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-yellow-400/50">
                    <img src="/15c9a4e8f241d87c0eb15a8e53c20f67.jpg" alt="VIP Bear" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-lg font-bold text-white flex items-center">
                      <img src="/f40dee76e463ef67d8cdea9b105b8fef.jpg" alt="VIP Bear" className="w-full h-full object-cover" />
                    </div>
                    <div className="text-sm text-yellow-400">50% bonus • Whitelisted • $5 once</div>
                  </div>
                </div>
                <button
                  onClick={() => handleSubscribe('lifetime')}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-xl font-bold active:scale-95 transition-all shadow-lg"
                >
                  💎 Get VIP
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );

  const renderEarn = () => (
    <div className="min-h-full bg-gradient-to-br from-slate-900 via-orange-900 to-red-900 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg blur-3xl animate-pulse"></div>
        <div className="absolute top-32 right-8 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-6 w-28 h-28 bg-gradient-to-br from-red-400 to-pink-500 rounded-lg blur-3xl animate-pulse delay-2000"></div>
        
        {/* Bearbrick Floating Elements */}
        <div className="absolute top-20 right-20 w-16 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg opacity-10 animate-bounce"></div>
        <div className="absolute bottom-32 right-12 w-12 h-15 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg opacity-10 animate-bounce delay-500"></div>
        <div className="absolute top-40 left-16 w-10 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg opacity-10 animate-bounce delay-1000"></div>
      </div>

      <div className="space-y-4 relative z-10 p-4">
        {/* Lucky Spin Section */}
        <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 rounded-2xl p-4 border border-slate-600/50 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <span className="mr-3 text-2xl">🎰</span>
            Lucky Spin
          </h3>
          <LuckySpin
            spinCount={user.spinCount}
            maxSpinCount={8}
            onSpin={(reward) => {
              handleLuckySpin(reward);
              return true;
            }}
            adsWatchedSpin={user.adsWatchedSpin || 0}
            onWatchAdSpin={() => {
              handleWatchAdSpin();
              return true;
            }}
          />
        </div>

        {/* Telegram Ads Section */}
        <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 rounded-2xl p-4 border border-slate-600/50 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <span className="mr-3 text-2xl">📺</span>
            Watch Ads
          </h3>
          <TelegramAds
            adsWatchedEnergy={user.adsWatchedEnergy}
            adsWatchedPoints={user.adsWatchedPoints}
            adsWatchedUsdt={user.adsWatchedUsdt}
            onWatchAdEnergy={() => {
              handleWatchAdEnergy();
            }}
            onWatchAdPoints={() => {
              handleWatchAdPoints();
            }}
            onWatchAdUsdt={() => {
              handleWatchAdUsdt();
            }}
            isSubscriber={user.subscriptionType !== 'none'}
          />
        </div>

        {/* Daily Earning Goals */}
        <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl p-4 border border-purple-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <span className="mr-3 text-2xl">🎯</span>
            Daily Goals
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-700/30 rounded-xl p-3 text-center">
              <div className="text-2xl mb-2">🎰</div>
              <div className="text-sm font-bold text-white">{8 - user.spinCount}/8</div>
              <div className="text-xs text-purple-400">Spins Used</div>
            </div>
            
            <div className="bg-slate-700/30 rounded-xl p-3 text-center">
              <div className="text-2xl mb-2">📺</div>
              <div className="text-sm font-bold text-white">
                {user.adsWatchedEnergy + user.adsWatchedPoints + user.adsWatchedUsdt}/54
              </div>
              <div className="text-xs text-blue-400">Ads Watched</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Daily Progress</span>
              <span>{Math.round(((user.adsWatchedEnergy + user.adsWatchedPoints + user.adsWatchedUsdt + (8 - user.spinCount)) / 62) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-400 to-pink-500 h-2 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(((user.adsWatchedEnergy + user.adsWatchedPoints + user.adsWatchedUsdt + (8 - user.spinCount)) / 62) * 100, 100)}%` 
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Earning Tips */}
        <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-4 border border-green-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center">
            <span className="mr-3 text-2xl">💡</span>
            Pro Tips
          </h3>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-3 p-2 bg-slate-700/30 rounded-lg">
              <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                <span className="text-green-400 text-sm">✨</span>
              </div>
              <div>
                <div className="text-sm font-bold text-white">Daily Reset</div>
                <div className="text-xs text-green-400">All limits reset at midnight UTC</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-2 bg-slate-700/30 rounded-lg">
              <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center">
                <span className="text-yellow-400 text-sm">⭐</span>
              </div>
              <div>
                <div className="text-sm font-bold text-white">Premium Benefits</div>
                <div className="text-xs text-yellow-400">Subscribers get 2x ad rewards</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFriends = () => (
    <FriendsPage
      user={user}
      leaderboard={leaderboard}
      userRank={userRank}
      onCopyReferral={handleCopyReferral}
      copied={copied}
    />
  );

  const renderPredictions = () => (
    <div className="space-y-4">
      <PredictionMarket
        userTelegramId={user.telegramId || user.id}
        userTonBalance={user.tonBalance}
        onBalanceUpdate={(newBalance) => setUser(prev => ({ ...prev, tonBalance: newBalance }))}
      />
    </div>
  );

  const renderSettings = () => (
    <SettingsPage 
      user={user} 
      onUpdateUser={(updates) => setUser(prev => ({ ...prev, ...updates }))} 
    />
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      <div className="max-w-sm mx-auto min-h-screen flex flex-col relative">
        {/* Main content */}
        <div className="flex-1 overflow-y-auto pb-20 px-2 pt-2" style={{ maxHeight: 'calc(100vh - 80px)' }}>
          {activeTab === 'home' && renderHome()}
          {activeTab === 'earn' && renderEarn()}
          {activeTab === 'friends' && renderFriends()}
          {activeTab === 'predictions' && renderPredictions()}
          {activeTab === 'settings' && renderSettings()}
        </div>

        {/* Navigation - 5 tabs */}
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-slate-900/95 via-slate-800/90 to-transparent backdrop-blur-xl z-50">
          <div className="max-w-sm mx-auto">
            <div className="flex justify-around items-center h-20 px-4 py-3">
              {[
                { 
                  id: 'home', 
                  icon: '🏠', 
                  label: 'Mine', 
                  activeColor: 'from-yellow-400 to-orange-500',
                  inactiveColor: 'from-slate-500 to-slate-600'
                },
                { 
                  id: 'earn', 
                  icon: '🎁', 
                  label: 'Earn', 
                  activeColor: 'from-blue-400 to-cyan-500',
                  inactiveColor: 'from-slate-500 to-slate-600'
                },
                { 
                  id: 'friends', 
                  icon: '👥', 
                  label: 'Friends', 
                  activeColor: 'from-purple-400 to-pink-500',
                  inactiveColor: 'from-slate-500 to-slate-600'
                },
                { 
                  id: 'predictions', 
                  icon: '🎯', 
                  label: 'Predict', 
                  activeColor: 'from-green-400 to-emerald-500',
                  inactiveColor: 'from-slate-500 to-slate-600'
                },
                { 
                  id: 'settings', 
                  icon: '⚙️', 
                  label: 'Settings', 
                  activeColor: 'from-slate-400 to-slate-500',
                  inactiveColor: 'from-slate-500 to-slate-600'
                }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex flex-col items-center justify-center transition-all duration-300 group relative"
                >
                  {/* Beautiful curved tablet background */}
                  <div className={`relative w-14 h-10 rounded-2xl flex items-center justify-center mb-1 transition-all duration-300 backdrop-blur-md border ${
                    activeTab === tab.id 
                      ? `bg-gradient-to-br ${tab.activeColor} bg-opacity-20 border-white/30 shadow-lg shadow-current/20` 
                      : `bg-gradient-to-br ${tab.inactiveColor} bg-opacity-10 border-white/10 group-hover:bg-opacity-20 group-hover:border-white/20`
                  }`}>
                    
                    {/* Icon */}
                    <span className="text-xl filter drop-shadow-sm">{tab.icon}</span>
                  </div>
                  
                  {/* Label */}
                  <span className={`text-xs font-medium transition-all duration-300 ${
                    activeTab === tab.id 
                      ? 'text-white' 
                      : 'text-slate-400 group-hover:text-slate-300'
                  }`}>
                    {tab.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Login Calendar Modal */}
        {showDailyCalendar && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-600/50 shadow-2xl relative overflow-hidden">
              {/* Beautiful Header Banner */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-t-3xl flex items-center justify-center">
                <div className="bg-gradient-to-r from-red-600 to-pink-600 px-6 py-2 rounded-full shadow-xl border-2 border-white/20">
                  <h3 className="text-lg font-bold text-white tracking-wide">DAILY REWARDS</h3>
                </div>
              </div>
              
              {/* Close Button */}
              <button
                onClick={() => setShowDailyCalendar(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              {/* Content */}
              <div className="text-center mt-20 space-y-6">
                {/* Bear Icon */}
                <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-4 border-yellow-400/60 shadow-xl">
                  <img 
                    src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                    alt="Bear Reward"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Daily Reward Info */}
                <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl p-6 border border-blue-500/30">
                  <h3 className="text-2xl font-bold text-white mb-2">Daily Bear Reward</h3>
                  <div className="flex items-center justify-center space-x-2 mb-4">
                    <img 
                      src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                      alt="Bear Points"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-3xl font-bold text-yellow-400">+100</span>
                    <span className="text-lg text-white">Points</span>
                  </div>
                  <p className="text-sm text-slate-300">Claim your daily bear points!</p>
                </div>
                
                {/* Claim Button - Always Visible */}
                <button
                  onClick={handleDailyLogin}
                  disabled={!canClaimDailyLogin()}
                  className={`w-full py-4 rounded-2xl font-bold text-lg active:scale-98 transition-all shadow-xl border-2 ${
                    canClaimDailyLogin()
                      ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white border-emerald-400'
                      : 'bg-slate-700 text-slate-400 border-slate-600 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-center space-x-2">
                    <img 
                      src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                      alt="Bear"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span>
                      {canClaimDailyLogin() ? 'Claim Daily Reward' : 'Already Claimed Today'}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default App;