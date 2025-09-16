import React from 'react';
import { Coins, TrendingUp, Users, Crown, Target } from 'lucide-react';

interface TokenAllocationProps {
  totalPoints: number;
  tonBalance: number;
  level: number;
}

export const TokenAllocation: React.FC<TokenAllocationProps> = ({
  totalPoints,
  tonBalance,
  level
}) => {
  const conversionRate = 18000; // 18,000 points = 1 TON
  const potentialTON = totalPoints / conversionRate;
  const allocationPercentage = Math.min((totalPoints / 1000000) * 100, 100); // Max 1M points for full allocation

  const milestones = [
    { points: 100000, ton: 5.56, reward: 'Bronze Miner', unlocked: totalPoints >= 100000 },
    { points: 500000, ton: 27.78, reward: 'Silver Miner', unlocked: totalPoints >= 500000 },
    { points: 1000000, ton: 55.56, reward: 'Gold Miner', unlocked: totalPoints >= 1000000 },
    { points: 2000000, ton: 111.11, reward: 'Diamond Miner', unlocked: totalPoints >= 2000000 },
    { points: 5000000, ton: 277.78, reward: 'Legendary Miner', unlocked: totalPoints >= 5000000 }
  ];

  return (
    <div className="space-y-4">
      {/* Token Allocation Status */}
      <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 rounded-lg p-4 border border-yellow-500/30">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
            <Coins className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Token Allocation</h3>
            <p className="text-sm text-yellow-400">Your mining progress</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-400">Total Points</span>
            <span className="text-lg font-bold text-white">{totalPoints.toLocaleString()}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-400">Potential TON</span>
            <span className="text-lg font-bold text-yellow-400">{potentialTON.toFixed(3)}</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-400">Current TON</span>
            <span className="text-lg font-bold text-green-400">{tonBalance.toFixed(3)}</span>
          </div>

          {/* Allocation Progress */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Allocation Progress</span>
              <span>{allocationPercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-orange-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(allocationPercentage, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Mining Milestones */}
      <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-lg p-4 border border-purple-500/30">
        <div className="flex items-center space-x-2 mb-4">
          <Target className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-bold text-white">Mining Milestones</h3>
        </div>

        <div className="space-y-3">
          {milestones.map((milestone, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                milestone.unlocked
                  ? 'bg-green-600/20 border-green-500/40'
                  : 'bg-slate-700/30 border-slate-600/40'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  milestone.unlocked ? 'bg-green-500' : 'bg-slate-600'
                }`}>
                  {milestone.unlocked ? (
                    <CheckCircle className="w-4 h-4 text-white" />
                  ) : (
                    <span className="text-xs font-bold text-white">{index + 1}</span>
                  )}
                </div>
                <div>
                  <div className={`text-sm font-medium ${
                    milestone.unlocked ? 'text-green-400' : 'text-slate-400'
                  }`}>
                    {milestone.reward}
                  </div>
                  <div className="text-xs text-slate-500">
                    {milestone.points.toLocaleString()} points
                  </div>
                </div>
              </div>
              <div className={`text-sm font-bold ${
                milestone.unlocked ? 'text-yellow-400' : 'text-slate-500'
              }`}>
                {milestone.ton.toFixed(2)} TON
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Conversion Info */}
      <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
        <h4 className="text-sm font-semibold text-white mb-3">Conversion Rate</h4>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400">18,000</div>
          <div className="text-sm text-slate-400">Points = 1 TON</div>
        </div>
      </div>
    </div>
  );
};