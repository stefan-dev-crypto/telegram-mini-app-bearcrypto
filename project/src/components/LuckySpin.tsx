import React, { useState, useEffect } from 'react';
import { Crown, Trophy, Star, Sparkles, Play } from 'lucide-react';

const SPIN_REWARDS = [
  { type: 'points', amount: 2000, label: '2K', color: '#fbbf24', emoji: '🐻', bgColor: '#fef3c7' },
  { type: 'ads', amount: 5, label: '5 Ads', color: '#3b82f6', emoji: '📺', bgColor: '#dbeafe' },
  { type: 'ton', amount: 0.004, label: '0.004', color: '#8b5cf6', emoji: '💎', bgColor: '#ede9fe' },
  { type: 'usdt', amount: 38, label: '38', color: '#10b981', emoji: '💵', bgColor: '#d1fae5' },
  { type: 'spins', amount: 20, label: '20x', color: '#f59e0b', emoji: '🎰', bgColor: '#fef3c7' },
  { type: 'tryagain', amount: 0, label: 'Try', color: '#6b7280', emoji: '🔄', bgColor: '#f3f4f6' },
  { type: 'ads', amount: 10, label: '10 Ads', color: '#06b6d4', emoji: '📺', bgColor: '#cffafe' },
  { type: 'energy', amount: 10, label: '+10', color: '#3b82f6', emoji: '⚡', bgColor: '#dbeafe' }
];

interface LuckySpinProps {
  spinCount: number;
  maxSpinCount: number;
  onSpin: (reward: any) => Promise<boolean> | void;
  adsWatchedSpin: number;
  onWatchAdSpin: () => Promise<boolean> | void;
}

export const LuckySpin: React.FC<LuckySpinProps> = ({ 
  spinCount, 
  maxSpinCount, 
  onSpin, 
  adsWatchedSpin, 
  onWatchAdSpin 
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastReward, setLastReward] = useState<any>(null);
  const [rotation, setRotation] = useState(0);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    if (lastReward) {
      setShowResult(true);
      const timer = setTimeout(() => setShowResult(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [lastReward]);

  const handleSpin = async () => {
    if (spinCount <= 0 || isSpinning) return;

    setIsSpinning(true);
    setLastReward(null);
    setShowResult(false);

    // Calculate where the wheel will stop - FIXED CALCULATION
    const segmentAngle = 360 / SPIN_REWARDS.length; // 45 degrees per segment
    const randomIndex = Math.floor(Math.random() * SPIN_REWARDS.length);
    
    // FIXED: Calculate the correct angle to land on the selected segment
    // The pointer is at the top (12 o'clock), so we need to calculate backwards
    // Each segment is 45 degrees, and we want the center of the segment to align with the pointer
    const segmentCenter = (randomIndex * segmentAngle) + (segmentAngle / 2);
    const targetAngle = 360 - segmentCenter; // Reverse because wheel spins clockwise
    
    // Add multiple full rotations for visual effect
    const spins = 5 + Math.random() * 3; // 5-8 full rotations
    const finalRotation = rotation + (360 * spins) + targetAngle;

    setRotation(finalRotation);

    setTimeout(() => {
      // FIXED: Use the correct reward based on the calculated index
      const reward = SPIN_REWARDS[randomIndex];
      setLastReward(reward);
      
      // Call onSpin with the EXACT reward that the arrow points to
      if (onSpin && typeof onSpin === 'function') {
        onSpin(reward);
      }
      
      setIsSpinning(false);
    }, 1500);
  };

  return (
    <div className="relative">
      {/* BEAUTIFUL GAME-STYLE HEADER */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-600 via-red-500 to-orange-600 rounded-3xl blur-lg opacity-50"></div>
        <div className="relative bg-gradient-to-r from-orange-600 via-red-500 to-orange-600 rounded-3xl p-1 shadow-2xl">
          <div className="bg-gradient-to-br from-orange-400 via-red-400 to-pink-500 rounded-3xl px-8 py-4 text-center">
            <h2 className="text-2xl font-black text-white tracking-wider drop-shadow-lg">
              🧸 BEARBRICK SPIN
            </h2>
            <div className="flex items-center justify-center space-x-2 mt-1">
              <Star className="w-4 h-4 text-yellow-200" />
              <span className="text-sm font-bold text-yellow-100">Win Bearbrick Prizes!</span>
              <Star className="w-4 h-4 text-yellow-200" />
            </div>
          </div>
        </div>
      </div>

      {/* PROFESSIONAL GAME WHEEL */}
      <div className="relative mb-8">
        {/* Outer Glow Ring */}
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-full blur-xl opacity-30 scale-110"></div>
        
        {/* Main Wheel Container */}
        <div className="relative w-80 h-80 mx-auto">
          {/* Decorative Outer Ring */}
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full p-2 shadow-2xl">
            <div className="w-full h-full bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full p-1">
              
              {/* Spinning Wheel */}
              <svg
                className="w-full h-full drop-shadow-2xl"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning ? 'transform 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none'
                }}
                viewBox="0 0 200 200"
              >
                {SPIN_REWARDS.map((reward, index) => {
                  const startAngle = (index * 360) / SPIN_REWARDS.length;
                  const endAngle = ((index + 1) * 360) / SPIN_REWARDS.length;
                  const midAngle = (startAngle + endAngle) / 2;
                  
                  const startX = 100 + 85 * Math.cos((startAngle - 90) * Math.PI / 180);
                  const startY = 100 + 85 * Math.sin((startAngle - 90) * Math.PI / 180);
                  const endX = 100 + 85 * Math.cos((endAngle - 90) * Math.PI / 180);
                  const endY = 100 + 85 * Math.sin((endAngle - 90) * Math.PI / 180);
                  
                  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
                  
                  const pathData = [
                    `M 100 100`,
                    `L ${startX} ${startY}`,
                    `A 85 85 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                    'Z'
                  ].join(' ');

                  const textX = 100 + 55 * Math.cos((midAngle - 90) * Math.PI / 180);
                  const textY = 100 + 55 * Math.sin((midAngle - 90) * Math.PI / 180);

                  return (
                    <g key={index}>
                      {/* Beautiful Gradient Segments */}
                      <defs>
                        <linearGradient id={`gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={reward.color} stopOpacity="0.9" />
                          <stop offset="100%" stopColor={reward.color} stopOpacity="0.7" />
                        </linearGradient>
                      </defs>
                      
                      <path
                        d={pathData}
                        fill={`url(#gradient-${index})`}
                        stroke="#ffffff"
                        strokeWidth="2"
                        className="drop-shadow-lg"
                      />
                      
                      {/* Prize Icons */}
                      <text
                        x={textX}
                        y={textY - 5}
                        textAnchor="middle"
                        className="fill-white font-bold drop-shadow-lg"
                        style={{ fontSize: '12px' }}
                      >
                        {reward.emoji}
                      </text>
                      <text
                        x={textX}
                        y={textY + 8}
                        textAnchor="middle"
                        className="fill-white font-bold drop-shadow-lg"
                        style={{ fontSize: '8px' }}
                      >
                        {reward.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Center Hub with Beautiful Design */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-full border-4 border-white flex items-center justify-center z-10 shadow-2xl">
                {isSpinning ? (
                  <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <div className="text-white font-black text-lg drop-shadow-lg">GO</div>
                )}
              </div>
            </div>
          </div>

          {/* Decorative Pointer - Arrow pointing down to wheel */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-8 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-t-full z-20 shadow-xl border-2 border-white"></div>

          {/* Sparkling Effects */}
          <div className="absolute top-4 left-4 w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
          <div className="absolute top-8 right-6 w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
          <div className="absolute bottom-6 left-8 w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
          <div className="absolute bottom-4 right-4 w-3 h-3 bg-purple-400 rounded-full animate-ping"></div>

          {/* Result Display */}
          {lastReward && !isSpinning && showResult && (
            <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-emerald-500 to-green-500 text-white text-sm font-bold px-6 py-3 rounded-full animate-bounce shadow-2xl border-2 border-emerald-300">
              🏆 {lastReward.emoji} {lastReward.label}
            </div>
          )}
        </div>
      </div>

      {/* SIMPLE SPIN INFO */}
      <div className="text-center space-y-4">
        <div className="text-sm text-slate-400">
          3 free spins daily • 8 max
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl px-6 py-2 inline-block shadow-xl border-2 border-orange-300">
          <div className="text-white font-black text-lg">
            🧸 {spinCount}/8 SPINS
          </div>
        </div>

        <button
          onClick={handleSpin}
          disabled={spinCount <= 0 || isSpinning}
          className={`w-full py-4 rounded-2xl font-black text-lg transition-all shadow-2xl border-2 ${
            spinCount > 0 && !isSpinning
              ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white hover:shadow-3xl active:scale-95 border-yellow-300 animate-pulse'
              : 'bg-slate-700 text-slate-400 cursor-not-allowed border-slate-600'
          }`}
        >
          {isSpinning ? (
            <div className="flex items-center justify-center space-x-3">
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>🎰 SPINNING...</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-3">
              <Sparkles className="w-6 h-6" />
              <span>🧸 SPIN THE BEARBRICK!</span>
              <Sparkles className="w-6 h-6" />
            </div>
          )}
        </button>

        {/* Watch Ad for Spin - SEPARATE FROM TELEGRAM ADS */}
        {typeof onWatchAdSpin === 'function' && adsWatchedSpin < 5 && spinCount < maxSpinCount && (
          <button
            onClick={async () => {
              try {
                await onWatchAdSpin();
              } catch (error) {
                console.error('Watch ad spin error:', error);
              }
            }}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl font-bold text-sm shadow-xl border border-blue-400/50 active:scale-95 transition-all"
          >
            <div className="flex items-center justify-center space-x-2">
              <Play className="w-4 h-4" />
              <span>🧸 Watch Ad for +1 Spin ({5 - adsWatchedSpin} left)</span>
            </div>
          </button>
        )}

        {adsWatchedSpin >= 5 && (
          <div className="text-center text-sm text-slate-400">
            🧸 All Bearbrick spins claimed today!
          </div>
        )}
      </div>
    </div>
  );
};