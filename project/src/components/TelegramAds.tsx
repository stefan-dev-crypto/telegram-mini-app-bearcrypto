import React from 'react';
import { Zap, Coins, DollarSign, Trophy, Star, Play, Gift } from 'lucide-react';

interface TelegramAdsProps {
  adsWatchedEnergy: number;
  adsWatchedPoints: number;
  adsWatchedUsdt: number;
  onWatchAdEnergy: () => void;
  onWatchAdPoints: () => void;
  onWatchAdUsdt: () => void;
  isSubscriber: boolean;
}

export const TelegramAds: React.FC<TelegramAdsProps> = ({
  adsWatchedEnergy,
  adsWatchedPoints,
  adsWatchedUsdt,
  onWatchAdEnergy,
  onWatchAdPoints,
  onWatchAdUsdt,
  isSubscriber
}) => {
  const maxAds = 18;

  return (
    <div className="space-y-6">

      {/* COMPACT AD CARDS GRID */}
      <div className="grid grid-cols-1 gap-3">
        
        {/* ENERGY ADS - Compact Card */}
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-400/30 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="text-sm font-bold text-white">⚡ Energy Boost</h3>
                <p className="text-xs text-blue-300">+10 Energy per ad</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-white">{adsWatchedEnergy}</div>
              <div className="text-xs text-blue-300">/{maxAds}</div>
            </div>
          </div>
          
          <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
            <div 
              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(adsWatchedEnergy / maxAds) * 100}%` }}
            ></div>
          </div>
          
          <button
            onClick={onWatchAdEnergy}
            disabled={adsWatchedEnergy >= maxAds}
            className={`w-full py-2 rounded-xl font-bold text-sm transition-all ${
              adsWatchedEnergy < maxAds
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white active:scale-95'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {adsWatchedEnergy < maxAds ? (
              <div className="flex items-center justify-center space-x-1">
                <Play className="w-3 h-3" />
                <span>Watch Ad ({maxAds - adsWatchedEnergy} left)</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-1">
                <Trophy className="w-3 h-3" />
                <span>Complete!</span>
              </div>
            )}
          </button>
        </div>

        {/* POINTS ADS - Compact Card */}
        <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Coins className="w-5 h-5 text-yellow-400" />
              <div>
                <h3 className="text-sm font-bold text-white">💰 Points Rush</h3>
                <p className="text-xs text-yellow-300">+500 Points per ad</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-white">{adsWatchedPoints}</div>
              <div className="text-xs text-yellow-300">/{maxAds}</div>
            </div>
          </div>
          
          <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
            <div 
              className="bg-gradient-to-r from-yellow-500 to-orange-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(adsWatchedPoints / maxAds) * 100}%` }}
            ></div>
          </div>
          
          <button
            onClick={onWatchAdPoints}
            disabled={adsWatchedPoints >= maxAds}
            className={`w-full py-2 rounded-xl font-bold text-sm transition-all ${
              adsWatchedPoints < maxAds
                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white active:scale-95'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {adsWatchedPoints < maxAds ? (
              <div className="flex items-center justify-center space-x-1">
                <Play className="w-3 h-3" />
                <span>Watch Ad ({maxAds - adsWatchedPoints} left)</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-1">
                <Trophy className="w-3 h-3" />
                <span>Complete!</span>
              </div>
            )}
          </button>
        </div>

        {/* USDT ADS - Compact Card */}
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-400/30 rounded-xl p-3 shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-green-400" />
              <div>
                <h3 className="text-sm font-bold text-white">💵 Points Vault</h3>
                <p className="text-xs text-green-300">+38 Points per ad</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-white">{adsWatchedUsdt}</div>
              <div className="text-xs text-green-300">/{maxAds}</div>
            </div>
          </div>
          
          <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
            <div 
              className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(adsWatchedUsdt / maxAds) * 100}%` }}
            ></div>
          </div>
          
          <button
            onClick={onWatchAdUsdt}
            disabled={adsWatchedUsdt >= maxAds}
            className={`w-full py-2 rounded-xl font-bold text-sm transition-all ${
              adsWatchedUsdt < maxAds
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white active:scale-95'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            {adsWatchedUsdt < maxAds ? (
              <div className="flex items-center justify-center space-x-1">
                <Play className="w-3 h-3" />
                <span>Watch Ad ({maxAds - adsWatchedUsdt} left)</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-1">
                <Star className="w-3 h-3" />
                <span>Complete!</span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* TODAY'S EARNINGS SUMMARY - Compact */}
      <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-400/30 rounded-xl p-3 shadow-lg">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center justify-center">
          <Trophy className="w-4 h-4 mr-2" />
          🧸 Today's Earnings
        </h3>
        
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center bg-slate-700/30 rounded-lg p-2">
            <div className="text-lg mb-1">⚡</div>
            <div className="text-sm font-bold text-blue-400">+{adsWatchedEnergy * 10}</div>
            <div className="text-xs text-blue-300">Energy</div>
          </div>
          
          <div className="text-center bg-slate-700/30 rounded-lg p-2">
            <div className="w-5 h-5 mx-auto mb-1 rounded-full overflow-hidden">
              <img 
                src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                alt="Bear Points"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-sm font-bold text-yellow-400">+{(adsWatchedPoints * 500).toLocaleString()}</div>
            <div className="text-xs text-yellow-300">Points</div>
          </div>
          
          <div className="text-center bg-slate-700/30 rounded-lg p-2">
            <div className="text-lg mb-1">💵</div>
            <div className="text-sm font-bold text-green-400">+{adsWatchedUsdt * 38}</div>
            <div className="text-xs text-green-300">USDT</div>
          </div>
        </div>
      </div>
    </div>
  );
};