import React, { useState } from 'react';
import { Target, TrendingUp, Users, Clock, Trophy, Crown, Star, Plus, Calendar, DollarSign, Zap, Siren as Fire, Sparkles, X, Check } from 'lucide-react';
import { usePredictionMarket } from '../hooks/usePredictionMarket';
import { useTonContract } from '../hooks/useTonContract';
import { supabase } from '../lib/supabase';

interface PredictionMarketProps {
  userTelegramId: string;
  userTonBalance: number;
  onBalanceUpdate: (newBalance: number) => void;
}

export const PredictionMarket: React.FC<PredictionMarketProps> = ({
  userTelegramId,
  userTonBalance,
  onBalanceUpdate
}) => {
  const { 
    predictions, 
    isLoading, 
    error,
    placeBet, 
    calculatePotentialWin,
    getUserBetOnPrediction 
  } = usePredictionMarket(userTelegramId);

  const { placeBet: placeTonBet, contractState, calculatePayout } = useTonContract();

  const [connected, setConnected] = useState(false);
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);
  const [betAmount, setBetAmount] = useState(0.1);
  const [betSide, setBetSide] = useState<'yes' | 'no'>('yes');
  const [isPlacingBet, setIsPlacingBet] = useState(false);
  const [showCreatePool, setShowCreatePool] = useState(false);
  const [activeTab, setActiveTab] = useState<'trending' | 'new' | 'ending' | 'my-bets'>('trending');

  // Create Pool Form State
  const [newPool, setNewPool] = useState({
    title: '',
    description: '',
    category: 'crypto',
    endDate: '',
    endTime: '23:59'
  });

  const handlePlaceBet = async () => {
    if (selectedPrediction && betAmount > 0 && betAmount <= userTonBalance) {
      setIsPlacingBet(true);
      
      try {
        const { data, error } = await supabase.functions.invoke('place-bet', {
          body: {
            prediction_id: selectedPrediction,
            side: betSide,
            amount: betAmount,
            user_telegram_id: userTelegramId
          }
        });
        
        if (error) throw error;
      
        if (data.success) {
          onBalanceUpdate(data.new_balance);
          setSelectedPrediction(null);
          
          alert(`🎉 Bet Placed Successfully!\n\n💰 ${betAmount} TON on ${betSide.toUpperCase()}\n🏆 Potential win: ${data.potential_win.toFixed(3)} TON\n\n✅ Good luck!`);
        } else {
          throw new Error(data.error || 'Failed to place bet');
        }
      } catch (error) {
        console.error('Bet placement error:', error);
        alert(`❌ Bet Failed\n\n${error.message}\n\nPlease try again.`);
      }
    }
    
    setIsPlacingBet(false);
  };

  const handleCreatePool = async () => {
    if (!newPool.title || !newPool.endDate) {
      alert('❌ Please fill in all required fields');
      return;
    }

    try {
      const endDateTime = new Date(`${newPool.endDate}T${newPool.endTime}`);
      
      const { data, error } = await supabase.functions.invoke('predictions', {
        method: 'POST',
        body: {
          title: newPool.title,
          description: newPool.description,
          end_date: endDateTime.toISOString(),
          category: newPool.category,
          featured: false,
          trending: false
        }
      });

      if (error) throw error;

      if (data.success) {
        alert('🎉 Prediction Pool Created Successfully!');
        setShowCreatePool(false);
        setNewPool({
          title: '',
          description: '',
          category: 'crypto',
          endDate: '',
          endTime: '23:59'
        });
        // Refresh predictions list
        window.location.reload();
      }
    } catch (error) {
      alert(`❌ Failed to create pool: ${error.message}`);
    }
  };

  const getPotentialWin = (prediction: any) => {
    const price = betSide === 'yes' ? prediction.yes_price : prediction.no_price;
    return betAmount / price;
  };

  const getTimeLeft = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return 'Ended';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };

  const filteredPredictions = predictions.filter(p => {
    switch (activeTab) {
      case 'trending':
        return p.trending || p.featured;
      case 'new':
        return new Date(p.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000);
      case 'ending':
        return new Date(p.end_date) < new Date(Date.now() + 24 * 60 * 60 * 1000);
      default:
        return true;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-white font-bold">Loading Predictions...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-900 via-purple-900 to-pink-900 relative overflow-hidden">
      {/* Beautiful Background Effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-500 rounded-lg blur-3xl animate-pulse"></div>
        <div className="absolute top-32 right-8 w-24 h-24 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-6 w-28 h-28 bg-gradient-to-br from-pink-400 to-red-500 rounded-lg blur-3xl animate-pulse delay-2000"></div>
      </div>

      <div className="space-y-4 relative z-10 p-4">
        {/* STUNNING HEADER */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 p-0.5 rounded-3xl shadow-2xl shadow-purple-500/50">
          <div className="bg-slate-900/95 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">🔮 Prediction Markets</h1>
                  <p className="text-sm text-purple-300">Bet on the future, earn TON</p>
                </div>
              </div>
              
              <button
                onClick={() => setShowCreatePool(true)}
                className="bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-2 rounded-xl text-white font-bold text-sm shadow-xl active:scale-95 transition-all"
              >
                <div className="flex items-center space-x-2">
                  <Plus className="w-4 h-4" />
                  <span>Create Pool</span>
                </div>
              </button>
            </div>

            {/* Balance Display */}
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 border border-yellow-500/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">💎</span>
                  <span className="text-yellow-400 font-bold">Your Balance</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">{userTonBalance.toFixed(3)}</div>
                  <div className="text-sm text-yellow-400">TON Available</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BEAUTIFUL STATS CARDS */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-4 border border-blue-500/30 text-center shadow-xl">
            <div className="text-2xl mb-2">👥</div>
            <div className="text-lg font-bold text-blue-400">{predictions.reduce((sum, p) => sum + p.traders, 0).toLocaleString()}</div>
            <div className="text-xs text-slate-400">Active Traders</div>
          </div>
          
          <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 rounded-2xl p-4 border border-yellow-500/30 text-center shadow-xl">
            <div className="text-2xl mb-2">💰</div>
            <div className="text-lg font-bold text-yellow-400">{predictions.reduce((sum, p) => sum + p.total_pool, 0).toFixed(0)}</div>
            <div className="text-xs text-slate-400">Total Pool</div>
          </div>
          
          <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-4 border border-green-500/30 text-center shadow-xl">
            <div className="text-2xl mb-2">🏆</div>
            <div className="text-lg font-bold text-green-400">96.8%</div>
            <div className="text-xs text-slate-400">Win Rate</div>
          </div>
        </div>

        {/* BEAUTIFUL TAB NAVIGATION */}
        <div className="bg-slate-800/50 rounded-2xl p-1 border border-slate-600/50 backdrop-blur-xl">
          <div className="grid grid-cols-4 gap-1">
            {[
              { id: 'trending', label: 'Trending', icon: '🔥' },
              { id: 'new', label: 'New', icon: '✨' },
              { id: 'ending', label: 'Ending', icon: '⏰' },
              { id: 'my-bets', label: 'My Bets', icon: '🎯' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-2 rounded-xl font-bold text-xs transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <div className="flex flex-col items-center space-y-1">
                  <span className="text-sm">{tab.icon}</span>
                  <span>{tab.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* STUNNING PREDICTION CARDS */}
        <div className="space-y-4">
          {filteredPredictions.map((prediction) => (
            <div
              key={prediction.id}
              className={`relative overflow-hidden rounded-3xl border transition-all shadow-2xl ${
                prediction.featured
                  ? 'bg-gradient-to-br from-yellow-600/20 to-orange-600/20 border-yellow-500/40 shadow-yellow-500/20'
                  : prediction.trending
                  ? 'bg-gradient-to-br from-emerald-600/20 to-green-600/20 border-emerald-500/40 shadow-emerald-500/20'
                  : 'bg-gradient-to-br from-slate-800/90 to-slate-700/90 border-slate-600/40'
              }`}
            >
              {/* Badges */}
              <div className="absolute top-4 right-4 flex space-x-2 z-10">
                {prediction.featured && (
                  <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-xl">
                    <Crown className="w-3 h-3 mr-1" />
                    FEATURED
                  </div>
                )}
                {prediction.trending && (
                  <div className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-xl">
                    <Fire className="w-3 h-3 mr-1" />
                    HOT
                  </div>
                )}
              </div>

              <div className="p-6">
                {/* Title and Description */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-3 pr-20">{prediction.title}</h3>
                  <p className="text-sm text-slate-300 mb-4">{prediction.description}</p>
                  
                  {/* Stats Row */}
                  <div className="flex items-center space-x-6 text-sm text-slate-400">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4" />
                      <span>{getTimeLeft(prediction.end_date)}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4" />
                      <span>{prediction.traders.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4" />
                      <span>{prediction.total_pool.toFixed(1)} TON</span>
                    </div>
                  </div>
                </div>

                {/* BEAUTIFUL BETTING INTERFACE */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <button
                    onClick={() => {
                      setSelectedPrediction(prediction.id);
                      setBetSide('yes');
                    }}
                    className={`p-4 rounded-2xl border-2 transition-all shadow-xl ${
                      selectedPrediction === prediction.id && betSide === 'yes'
                        ? 'bg-gradient-to-br from-emerald-500/30 to-green-500/30 border-emerald-400 shadow-emerald-500/50'
                        : 'bg-slate-700/50 border-slate-600 hover:border-emerald-400/50 hover:shadow-emerald-500/20'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-400 mb-2">YES</div>
                      <div className="text-xl font-bold text-white mb-1">{prediction.yes_price.toFixed(2)}</div>
                      <div className="text-sm text-slate-400">TON to win 1</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedPrediction(prediction.id);
                      setBetSide('no');
                    }}
                    className={`p-4 rounded-2xl border-2 transition-all shadow-xl ${
                      selectedPrediction === prediction.id && betSide === 'no'
                        ? 'bg-gradient-to-br from-red-500/30 to-pink-500/30 border-red-400 shadow-red-500/50'
                        : 'bg-slate-700/50 border-slate-600 hover:border-red-400/50 hover:shadow-red-500/20'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-400 mb-2">NO</div>
                      <div className="text-xl font-bold text-white mb-1">{prediction.no_price.toFixed(2)}</div>
                      <div className="text-sm text-slate-400">TON to win 1</div>
                    </div>
                  </button>
                </div>

                {/* BET PLACEMENT INTERFACE */}
                {selectedPrediction === prediction.id && (
                  <div className="bg-gradient-to-br from-slate-800/80 to-slate-700/80 rounded-2xl p-6 border border-slate-600/50 backdrop-blur-sm shadow-xl">
                    {!connected && (
                      <div className="mb-4 p-4 bg-orange-500/20 rounded-xl border border-orange-500/30">
                        <div className="text-sm text-orange-400 text-center flex items-center justify-center space-x-2">
                          <Zap className="w-4 h-4" />
                          <span>⚠️ Connect your TON wallet in Settings to place bets</span>
                        </div>
                      </div>
                    )}
                    
                    <div className="mb-4">
                      <label className="text-sm text-slate-400 block mb-2">Bet Amount (TON)</label>
                      <input
                        type="number"
                        value={betAmount}
                        onChange={(e) => setBetAmount(Number(e.target.value))}
                        min="0.01"
                        max={userTonBalance}
                        step="0.01"
                        className="w-full px-4 py-3 bg-slate-800 text-white rounded-xl border border-slate-600 focus:border-purple-500 focus:outline-none text-lg font-bold"
                        placeholder="0.1"
                      />
                    </div>

                    <div className="mb-6 p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300">Potential Win:</span>
                        <div className="text-right">
                          <div className="text-xl font-bold text-emerald-400">
                            {getPotentialWin(prediction).toFixed(3)} TON
                          </div>
                          <div className="text-xs text-slate-400">
                            +{((getPotentialWin(prediction) - betAmount) / betAmount * 100).toFixed(1)}% profit
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handlePlaceBet}
                      disabled={!selectedPrediction || isPlacingBet || betAmount <= 0 || betAmount > userTonBalance || !connected}
                      className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-xl ${
                        betAmount <= userTonBalance && betAmount > 0 && !isPlacingBet && connected
                          ? `bg-gradient-to-r ${
                              betSide === 'yes' 
                                ? 'from-emerald-500 to-green-500 shadow-emerald-500/50' 
                                : 'from-red-500 to-pink-500 shadow-red-500/50'
                            } text-white active:scale-98 border-2 ${
                              betSide === 'yes' ? 'border-emerald-400' : 'border-red-400'
                            }`
                          : 'bg-slate-700 text-slate-400 cursor-not-allowed border-2 border-slate-600'
                      }`}
                    >
                      {!connected ? (
                        <div className="flex items-center justify-center space-x-2">
                          <Zap className="w-5 h-5" />
                          <span>🔒 Connect Wallet to Bet</span>
                        </div>
                      ) : isPlacingBet ? (
                        <div className="flex items-center justify-center space-x-3">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Placing Bet...</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center space-x-2">
                          <Target className="w-5 h-5" />
                          <span>🎯 Place {betSide.toUpperCase()} Bet</span>
                        </div>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPredictions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔮</div>
            <div className="text-xl font-bold text-white mb-2">No predictions found</div>
            <div className="text-slate-400 mb-6">Be the first to create a prediction pool!</div>
            <button
              onClick={() => setShowCreatePool(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 px-6 py-3 rounded-xl text-white font-bold shadow-xl active:scale-95 transition-all"
            >
              Create First Pool
            </button>
          </div>
        )}
      </div>

      {/* CREATE POOL MODAL */}
      {showCreatePool && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl w-full max-w-md border border-slate-600/50 shadow-2xl max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Plus className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Create Prediction Pool</h3>
                    <p className="text-purple-200 text-sm">Start your own prediction market</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreatePool(false)}
                  className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Form */}
            <div className="p-6 space-y-6">
              <div>
                <label className="text-sm text-slate-400 block mb-2">Prediction Title *</label>
                <input
                  type="text"
                  value={newPool.title}
                  onChange={(e) => setNewPool(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Will Bitcoin reach $150,000 by 2025?"
                  className="w-full px-4 py-3 bg-slate-700 text-white rounded-xl border border-slate-600 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 block mb-2">Description</label>
                <textarea
                  value={newPool.description}
                  onChange={(e) => setNewPool(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Provide more details about your prediction..."
                  rows={3}
                  className="w-full px-4 py-3 bg-slate-700 text-white rounded-xl border border-slate-600 focus:border-purple-500 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 block mb-2">Category</label>
                <select
                  value={newPool.category}
                  onChange={(e) => setNewPool(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-700 text-white rounded-xl border border-slate-600 focus:border-purple-500 focus:outline-none"
                >
                  <option value="crypto">🪙 Cryptocurrency</option>
                  <option value="sports">⚽ Sports</option>
                  <option value="politics">🏛️ Politics</option>
                  <option value="tech">💻 Technology</option>
                  <option value="entertainment">🎬 Entertainment</option>
                  <option value="other">🌟 Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 block mb-2">End Date *</label>
                  <input
                    type="date"
                    value={newPool.endDate}
                    onChange={(e) => setNewPool(prev => ({ ...prev, endDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 bg-slate-700 text-white rounded-xl border border-slate-600 focus:border-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-400 block mb-2">End Time</label>
                  <input
                    type="time"
                    value={newPool.endTime}
                    onChange={(e) => setNewPool(prev => ({ ...prev, endTime: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-700 text-white rounded-xl border border-slate-600 focus:border-purple-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-blue-500/20 rounded-xl p-4 border border-blue-500/30">
                <div className="text-sm text-blue-400 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4" />
                    <span>💡 Tips for creating great predictions:</span>
                  </div>
                  <ul className="text-xs space-y-1 ml-6">
                    <li>• Make it clear and specific</li>
                    <li>• Set a reasonable end date</li>
                    <li>• Provide context in description</li>
                    <li>• Choose the right category</li>
                  </ul>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowCreatePool(false)}
                  className="flex-1 py-3 bg-slate-600 text-white rounded-xl font-medium hover:bg-slate-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreatePool}
                  disabled={!newPool.title || !newPool.endDate}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <Check className="w-4 h-4" />
                    <span>Create Pool</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};