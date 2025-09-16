import React, { useState } from 'react';
import { Users, Trophy, Copy, CheckCircle, Crown, Star, Zap, Medal, Award, Target } from 'lucide-react';

interface FriendsPageProps {
  user: any;
  leaderboard: any[];
  userRank: number;
  onCopyReferral: () => void;
  copied: boolean;
}

export const FriendsPage: React.FC<FriendsPageProps> = ({
  user,
  leaderboard,
  userRank,
  onCopyReferral,
  copied
}) => {
  const [activeTab, setActiveTab] = useState<'team' | 'leaderboard'>('team');
  const referralLink = `https://t.me/bearcrypto18bot?start=${user.referralCode}`;
  const totalEarnings = user.referrals * 5000;

  // Mock top 3 players for the podium (replace with real data)
  const topThree = [
    { 
      rank: 2, 
      name: 'CryptoBear', 
      points: 2847000, 
      avatar: '/0277c610ccec0deeba476ba68be2e2c3.jpg',
      streak: '5 days 🔥',
      level: 18
    },
    { 
      rank: 1, 
      name: 'BearKing', 
      points: 3245000, 
      avatar: '/6b38743c1a8e42efed9019faadc1bb4f.jpg',
      streak: '10 days 🔥',
      level: 20
    },
    { 
      rank: 3, 
      name: 'MiningMaster', 
      points: 1923000, 
      avatar: '/447778a4898ebb023fc16e3ec03b0da8.jpg',
      streak: '3 days 🔥',
      level: 15
    }
  ];

  const otherPlayers = [
    { rank: 4, name: 'Evil Monkey', points: 1650000, avatar: '/8b5b0b4fa1bf4220ac1fd7dc80a8c835.jpg', level: 14 },
    { rank: 5, name: 'Cutie Neko', points: 1580000, avatar: '/e81e6c5fdc6c122d2808916e5b4e706b.jpg', level: 13 },
    { rank: 6, name: 'Motorono', points: 1450000, avatar: '/2599edce1ef3778187c684abfac17f9d.jpg', level: 12 }
  ];

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-900 via-orange-900 to-red-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg blur-3xl animate-pulse"></div>
        <div className="absolute top-32 right-8 w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-6 w-28 h-28 bg-gradient-to-br from-red-400 to-pink-500 rounded-lg blur-3xl animate-pulse delay-2000"></div>
        
        {/* Floating Bearbrick Elements */}
        <div className="absolute top-20 right-20 w-8 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg opacity-20 animate-bounce"></div>
        <div className="absolute bottom-32 right-12 w-6 h-8 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg opacity-20 animate-bounce delay-500"></div>
        <div className="absolute top-40 left-16 w-5 h-6 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg opacity-20 animate-bounce delay-1000"></div>
      </div>

      <div className="space-y-6 relative z-10">
        {/* Header with Tab Switcher */}
        <div className="bg-gradient-to-r from-orange-600/20 via-red-500/20 to-orange-600/20 rounded-3xl p-6 border border-orange-400/30 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">🧸 Bearbrick Leaderboard</h2>
              <p className="text-sm text-orange-300">Compete with the best Bearbricks</p>
            </div>
            <div className="bg-gradient-to-r from-orange-400 to-red-500 px-3 py-1 rounded-lg">
              <span className="text-white font-bold text-sm">🧸 LIVE</span>
            </div>
          </div>
          
          {/* Tab Switcher */}
          <div className="flex bg-slate-800/50 rounded-2xl p-1 border border-slate-600/50">
            <button 
              onClick={() => setActiveTab('team')}
              className={`flex-1 py-2 px-4 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'team' 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Bear Team
            </button>
            <button 
              onClick={() => setActiveTab('leaderboard')}
              className={`flex-1 py-2 px-4 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'leaderboard' 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Leaderboard
            </button>
          </div>
        </div>

        {/* CONDITIONAL CONTENT BASED ON ACTIVE TAB */}
        {activeTab === 'team' ? (
          /* REFERRAL SYSTEM CONTENT */
          <div className="space-y-6">
            {/* Referral System */}
            <div className="bg-gradient-to-r from-orange-600/20 via-red-500/20 to-orange-600/20 rounded-2xl p-4 border border-orange-400/30 backdrop-blur-xl shadow-xl">
              <h2 className="text-xl font-bold text-white">🧸 Bear Friends</h2>
              <p className="text-xs text-orange-300">Build your empire</p>
            </div>
            <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-5 border border-blue-500/30 backdrop-blur-sm shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <span className="mr-3 text-2xl">🐻</span>
                Invite Bears
              </h3>
              
              <div className="space-y-4">
                {/* Referral Code Display */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-600/50">
                  <div className="text-sm text-slate-400 mb-2">Your Bear Code</div>
                  <div className="flex items-center justify-between">
                    <div className="font-mono text-lg font-bold text-white bg-slate-700/50 px-3 py-2 rounded-lg">
                      {user.referralCode}
                    </div>
                    <button
                      onClick={onCopyReferral}
                      className={`px-4 py-2 rounded-xl font-bold transition-all ${
                        copied 
                          ? 'bg-green-500 text-white' 
                          : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg'
                      }`}
                    >
                      {copied ? (
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4" />
                          <span>Copied!</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Copy className="w-4 h-4" />
                          <span>Copy Link</span>
                        </div>
                      )}
                    </button>
                  </div>
                </div>

                {/* Referral Benefits */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30 text-center">
                    <div className="text-2xl mb-2">💰</div>
                    <div className="text-sm font-bold text-white">5,000 Points</div>
                    <div className="text-xs text-green-400">Per Friend</div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl p-4 border border-yellow-500/30 text-center">
                    <div className="w-8 h-8 mx-auto mb-2 rounded-full overflow-hidden border border-yellow-400/50">
                      <img 
                        src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                        alt="Bear Points"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-sm font-bold text-white">10% Bonus</div>
                    <div className="text-xs text-yellow-400">From Mining</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Empire Stats */}
            <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl p-5 border border-purple-500/30 backdrop-blur-sm shadow-xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                <span className="mr-3 text-2xl">🐻</span>
                Your Bear Empire
              </h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-400/30">
                  <div className="text-2xl font-bold text-white">{user.referrals}</div>
                  <div className="text-xs text-purple-300">Bears</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl border border-blue-400/30">
                  <div className="text-2xl font-bold text-white">#{userRank}</div>
                  <div className="text-xs text-blue-300">Global Rank</div>
                </div>
                <div className="text-center p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl border border-green-400/30">
                  <div className="text-2xl font-bold text-white">{(totalEarnings / 1000).toFixed(0)}K</div>
                  <div className="text-xs text-green-300">Earned</div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* LEADERBOARD CONTENT */
          <div className="space-y-6">
            {/* 3D PODIUM SECTION */}
            <div className="relative">
              {/* Golden Trophy at Top */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl shadow-yellow-500/50 mb-2">
                  <Trophy className="w-8 h-8 text-yellow-900" />
                </div>
              </div>

              {/* 3D Podium with Top 3 */}
              <div className="relative flex items-end justify-center space-x-4 mb-8">
                {/* 2nd Place - Left */}
                <div className="flex flex-col items-center">
                  {/* Avatar */}
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-slate-300 shadow-xl">
                      <img src="/f5b0c6d60016f3be027e7247d6c08d81.jpg" alt={topThree[0].name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-slate-400 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-white text-xs font-bold">2</span>
                    </div>
                  </div>
                  
                  {/* Name and Stats */}
                  <div className="text-center mb-2">
                    <div className="text-sm font-bold text-white">{topThree[0].name}</div>
                    <div className="text-xs text-slate-400">{topThree[0].streak}</div>
                  </div>

                  {/* 2nd Place Podium */}
                  <div className="w-20 h-16 bg-gradient-to-t from-slate-600 to-slate-400 rounded-t-lg shadow-2xl flex items-center justify-center border-t-4 border-slate-300">
                    <span className="text-4xl font-bold text-white opacity-50">2</span>
                  </div>
                </div>

                {/* 1st Place - Center (Tallest) */}
                <div className="flex flex-col items-center">
                  {/* Crown */}
                  <div className="mb-2">
                    <Crown className="w-8 h-8 text-yellow-400" />
                  </div>
                  
                  {/* Avatar */}
                  <div className="relative mb-3">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-yellow-400 shadow-2xl shadow-yellow-500/50">
                      <img src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" alt={topThree[1].name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                      <span className="text-yellow-900 text-sm font-bold">1</span>
                    </div>
                  </div>
                  
                  {/* Name and Stats */}
                  <div className="text-center mb-2">
                    <div className="text-lg font-bold text-white">{topThree[1].name}</div>
                    <div className="text-sm text-yellow-400">{topThree[1].streak}</div>
                  </div>

                  {/* 1st Place Podium (Tallest) */}
                  <div className="w-24 h-20 bg-gradient-to-t from-yellow-600 to-yellow-400 rounded-t-lg shadow-2xl flex items-center justify-center border-t-4 border-yellow-300">
                    <span className="text-5xl font-bold text-yellow-900">1</span>
                  </div>
                </div>

                {/* 3rd Place - Right */}
                <div className="flex flex-col items-center">
                  {/* Avatar */}
                  <div className="relative mb-3">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-orange-400 shadow-xl">
                      <img src="/6b38743c1a8e42efed9019faadc1bb4f.jpg" alt={topThree[2].name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center border-2 border-white">
                      <span className="text-white text-xs font-bold">3</span>
                    </div>
                  </div>
                  
                  {/* Name and Stats */}
                  <div className="text-center mb-2">
                    <div className="text-sm font-bold text-white">{topThree[2].name}</div>
                    <div className="text-xs text-slate-400">{topThree[2].streak}</div>
                  </div>

                  {/* 3rd Place Podium */}
                  <div className="w-20 h-12 bg-gradient-to-t from-orange-600 to-orange-400 rounded-t-lg shadow-2xl flex items-center justify-center border-t-4 border-orange-300">
                    <span className="text-3xl font-bold text-white opacity-80">3</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Players List */}
            <div className="space-y-3">
              {otherPlayers.map((player, index) => (
                <div 
                  key={player.rank} 
                  className="bg-gradient-to-r from-slate-800/80 to-slate-700/80 rounded-2xl p-4 border border-slate-600/50 backdrop-blur-sm shadow-xl hover:scale-[1.02] transition-all"
                >
                  <div className="flex items-center space-x-4">
                    {/* Rank Number */}
                    <div className="w-12 h-12 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center border-2 border-slate-500">
                      <span className="text-2xl font-bold text-white">{player.rank}</span>
                    </div>
                    
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-slate-500 shadow-lg">
                      <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
                    </div>
                    
                    {/* Player Info */}
                    <div className="flex-1">
                      <div className="text-lg font-bold text-white">{player.name}</div>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-sm text-green-400">{player.points.toLocaleString()}</span>
                      </div>
                    </div>
                    
                    {/* Level Badge */}
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 rounded-full">
                      <span className="text-white font-bold text-sm">Lv.{player.level}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Your Position Card */}
            <div className="bg-gradient-to-br from-emerald-600/20 to-green-600/20 rounded-2xl p-4 border border-emerald-500/30 relative overflow-hidden shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 via-green-500/10 to-emerald-400/10 blur-xl"></div>
              <div className="relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full flex items-center justify-center shadow-xl">
                      <span className="text-emerald-900 font-bold text-lg">#{userRank}</span>
                    </div>
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-400 shadow-lg">
                      <img src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" alt="Your Avatar" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-white">{user.name || 'You'}</div>
                      <div className="text-sm text-emerald-400">{user.totalPoints.toLocaleString()} points</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-emerald-400">{user.tonBalance.toFixed(2)} TON</div>
                    <div className="text-sm text-slate-400">Level {user.level}</div>
                  </div>
                </div>
                
                <div className="mt-3 bg-slate-700/50 rounded-full h-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full" style={{ width: '20%' }}></div>
                </div>
                <div className="text-xs text-slate-400 mt-1 text-center">20% to next rank</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};