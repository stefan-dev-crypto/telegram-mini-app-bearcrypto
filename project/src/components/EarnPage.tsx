import React from 'react';
import { Star, Sparkles, Trophy, Target, Zap, Gift } from 'lucide-react';
import { LuckySpin } from './LuckySpin';
import { TelegramAds } from './TelegramAds';

interface EarnPageProps {
  gameState: any;
  spinWheel: (reward: any) => Promise<boolean>;
  watchAdEnergy: () => Promise<boolean>;
  watchAdPoints: () => Promise<boolean>;
  watchAdUsdt: () => Promise<boolean>;
}

export const EarnPage: React.FC<EarnPageProps> = ({
  gameState,
  spinWheel,
  watchAdEnergy,
  watchAdPoints,
  watchAdUsdt
}) => {
  // Ensure gameState exists with defaults
  const safeGameState = {
    spinCount: gameState?.spinCount || 0,
    adsWatchedEnergy: gameState?.adsWatchedEnergy || 0,
    adsWatchedPoints: gameState?.adsWatchedPoints || 0,
    adsWatchedUsdt: gameState?.adsWatchedUsdt || 0,
    adsWatchedSpin: gameState?.adsWatchedSpin || 0,
    subscriptionType: gameState?.subscriptionType || 'none',
    ...gameState
  };

  return (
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
        {/* Earn Page Header */}
        <div className="bg-gradient-to-r from-orange-600 via-red-500 to-orange-600 rounded-2xl p-4 border border-orange-400/30 backdrop-blur-xl shadow-xl">
          <div className="text-center">
            <h2 className="text-xl font-bold text-white mb-2">🧸 Bearbrick Earning</h2>
            <p className="text-sm text-orange-200">Multiple ways to earn rewards</p>
          </div>
        </div>

        {/* Lucky Spin Section */}
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-white text-center flex items-center justify-center">
            <span className="mr-2 text-xl">🎰</span>
            Lucky Spin
          </h3>
          <LuckySpin
            spinCount={safeGameState.spinCount}
            maxSpinCount={8}
            onSpin={spinWheel}
            adsWatchedSpin={safeGameState.adsWatchedSpin}
            onWatchAdSpin={() => {}}
          />

        {/* Telegram Ads Section */}
        <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 rounded-2xl p-4 border border-slate-600/50 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <span className="mr-3 text-2xl">📺</span>
            Watch Ads
          </h3>
          <TelegramAds
            adsWatchedEnergy={safeGameState.adsWatchedEnergy}
            adsWatchedPoints={safeGameState.adsWatchedPoints}
            adsWatchedUsdt={safeGameState.adsWatchedUsdt}
            onWatchAdEnergy={watchAdEnergy}
            onWatchAdPoints={watchAdPoints}
            onWatchAdUsdt={watchAdUsdt}
            isSubscriber={safeGameState.subscriptionType !== 'none'}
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
              <div className="text-sm font-bold text-white">{8 - safeGameState.spinCount}/8</div>
              <div className="text-xs text-purple-400">Spins Used</div>
            </div>
            
            <div className="bg-slate-700/30 rounded-xl p-3 text-center">
              <div className="text-2xl mb-2">📺</div>
              <div className="text-sm font-bold text-white">
                {safeGameState.adsWatchedEnergy + safeGameState.adsWatchedPoints + safeGameState.adsWatchedUsdt}/54
              </div>
              <div className="text-xs text-blue-400">Ads Watched</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Daily Progress</span>
              <span>{Math.round(((safeGameState.adsWatchedEnergy + safeGameState.adsWatchedPoints + safeGameState.adsWatchedUsdt + (8 - safeGameState.spinCount)) / 62) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-400 to-pink-500 h-2 rounded-full transition-all duration-500"
                style={{ 
                  width: `${Math.min(((safeGameState.adsWatchedEnergy + safeGameState.adsWatchedPoints + safeGameState.adsWatchedUsdt + (8 - safeGameState.spinCount)) / 62) * 100, 100)}%` 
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
                <Sparkles className="w-4 h-4 text-green-400" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Daily Reset</div>
                <div className="text-xs text-green-400">All limits reset at midnight UTC</div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-2 bg-slate-700/30 rounded-lg">
              <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center">
                <Star className="w-4 h-4 text-yellow-400" />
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
};
  )
}