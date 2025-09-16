import React from 'react';
import { Users, Crown, Trophy, Copy, ExternalLink, Target } from 'lucide-react';

interface ReferralSystemProps {
  referrals: number;
  referralCode: string;
  totalEarnings: number;
  onCopyReferral: () => void;
  copied: boolean;
}

export const ReferralSystem: React.FC<ReferralSystemProps> = ({
  referrals,
  referralCode,
  totalEarnings,
  onCopyReferral,
  copied
}) => {
  const referralLink = `https://t.me/bearcrypto18bot?start=${referralCode}`;
  
  const topRecruiters = [
    { rank: 1, name: 'BearKing', referrals: 2847, earnings: 14235000, country: '🇺🇸', level: 18 },
    { rank: 2, name: 'CryptoLord', referrals: 2156, earnings: 10780000, country: '🇷🇺', level: 17 },
    { rank: 3, name: 'MiningMaster', referrals: 1923, earnings: 9615000, country: '🇩🇪', level: 16 }
  ];

  return (
    <div className="space-y-4">
      {/* COMPACT REFERRAL HEADER */}
      <div className="bg-gradient-to-br from-yellow-600 via-yellow-500 to-orange-600 p-0.5 rounded-lg shadow-lg shadow-yellow-500/30">
        <div className="bg-slate-900/95 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center shadow-lg">
              <Users className="w-4 h-4 text-yellow-900" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">🐻 Bear Empire</h2>
              <p className="text-xs text-yellow-400">Network building</p>
            </div>
          </div>

          {/* COMPACT EMPIRE STATS */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-400">{referrals}</div>
              <div className="text-xs text-slate-400">🐻 Bears Recruited</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-emerald-400">{totalEarnings.toLocaleString()}</div>
              <div className="text-xs text-slate-400">💰 Empire Earnings</div>
            </div>
          </div>
        </div>
      </div>

      {/* COMPACT REFERRAL LINK */}
      <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 shadow-lg rounded-lg p-3">
        <div className="flex items-center space-x-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Crown className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-white">👑 Your Empire Code</div>
            <div className="text-xs text-purple-400">Share and build your army</div>
          </div>
        </div>

        <div className="bg-slate-700/50 rounded-lg p-3 mb-3 border border-slate-600/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="text-xs text-slate-400 mb-1">🏆 Empire Code</div>
              <div className="text-lg font-bold text-yellow-400">{referralCode}</div>
            </div>
            <button
              onClick={onCopyReferral}
              className="flex items-center space-x-1 px-3 py-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-lg active:scale-95 transition-all"
            >
              {copied ? (
                <>
                  <Trophy className="w-4 h-4" />
                  <span className="font-bold text-xs">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="font-bold text-xs">Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        <button className="w-full py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-bold text-sm active:scale-98 transition-all">
          <div className="flex items-center justify-center space-x-2">
            <ExternalLink className="w-4 h-4" />
            <span>🚀 Share Empire Link</span>
          </div>
        </button>
      </div>

      {/* COMPACT TOP RECRUITERS */}
      <div className="bg-gradient-to-br from-yellow-600 via-yellow-500 to-orange-600 p-0.5 rounded-lg shadow-lg shadow-yellow-500/30">
        <div className="bg-slate-900/95 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
              <Trophy className="w-4 h-4 text-yellow-900" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">🏆 Empire Legends</div>
              <div className="text-xs text-yellow-400">Top recruiters</div>
            </div>
          </div>

          <div className="space-y-2">
            {topRecruiters.map((recruiter, index) => (
              <div key={recruiter.rank} className="flex items-center justify-between p-2 bg-slate-700/50 rounded-lg border border-slate-600/50">
                <div className="flex items-center space-x-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-yellow-900' :
                    index === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-500 text-slate-900' :
                    'bg-gradient-to-br from-orange-400 to-red-500 text-orange-900'
                  }`}>
                    {recruiter.rank}
                  </div>
                  <div>
                    <div className="flex items-center space-x-1">
                      <span className="text-sm font-bold text-white">{recruiter.name}</span>
                      <span className="text-sm">{recruiter.country}</span>
                    </div>
                    <div className="text-xs text-slate-400">{recruiter.referrals.toLocaleString()} bears</div>
                  </div>
                </div>
                <div className="text-xs text-emerald-400">{(recruiter.earnings / 1000000).toFixed(1)}M</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};