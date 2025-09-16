import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Edit3, 
  Crown, 
  Wallet, 
  Volume2, 
  Vibrate, 
  Download, 
  ExternalLink,
  Check,
  X,
  Upload,
  User,
  Trophy,
  Star,
  Zap,
  ArrowRight,
  LogOut,
  Shield
} from 'lucide-react';
import { useWallet } from '../hooks/useWallet';
import { AdminPanel } from './AdminPanel';

interface SettingsPageProps {
  user: any;
  onUpdateUser: (updates: any) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ user, onUpdateUser }) => {
  // AUTHORIZED ADMINS LIST - Easy to add more admins
  const AUTHORIZED_ADMINS = [
    {
      telegramId: '1004008616',
      username: 'Lord_Boffin',
      firstName: 'Lord',
      lastName: 'Boffin',
      role: 'Super Administrator',
      permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics', 'add_admins']
    }
    // Add more admins here later:
    // {
    //   telegramId: '123456789',
    //   username: 'Admin2',
    //   firstName: 'John',
    //   lastName: 'Doe',
    //   role: 'Administrator',
    //   permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics']
    // }
  ];

  // Check if user is authorized admin
  const isAuthorizedAdmin = (telegramId: string) => {
    // STRICT SECURITY CHECK - ONLY SPECIFIC TELEGRAM ID
    const isAdmin = telegramId === '1004008616'; // ONLY Lord_Boffin has access
    
    if (isAdmin) {
      console.log('✅ ADMIN ACCESS GRANTED:', {
        telegramId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });
    } else if (telegramId) {
      console.warn('❌ UNAUTHORIZED ADMIN ACCESS ATTEMPT:', {
        telegramId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });
    }
    
    return isAdmin;
  };

  // Get admin info
  const getAdminInfo = (telegramId: string) => {
    return AUTHORIZED_ADMINS.find(admin => admin.telegramId === telegramId);
  };

  const [editingUsername, setEditingUsername] = useState(false);
  const [tempUsername, setTempUsername] = useState(user.username || 'Bear Miner');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showWithdrawPage, setShowWithdrawPage] = useState(false);
  const [showWalletPicker, setShowWalletPicker] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Use real wallet hook
  const { wallet, connect, disconnect, withdrawUSDT } = useWallet(user.id);

  // Update user state when wallet connection changes
  useEffect(() => {
    onUpdateUser({ 
      walletConnected: wallet.isConnected,
      walletAddress: wallet.address || '',
      walletType: wallet.walletType || null
    });
  }, [wallet.isConnected, wallet.address, wallet.walletType, onUpdateUser]);

  // All bear avatars available
  const bearAvatars = [
    '/414d6d89039bdc6cc4920675d5962594.jpg',
    '/8b5b0b4fa1bf4220ac1fd7dc80a8c835.jpg',
    '/e81e6c5fdc6c122d2808916e5b4e706b.jpg',
    '/2599edce1ef3778187c684abfac17f9d.jpg',
    '/f5b0c6d60016f3be027e7247d6c08d81.jpg',
    '/6a752d540dcf40386442585223779014.jpg',
    '/6b38743c1a8e42efed9019faadc1bb4f.jpg',
    '/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg',
    '/eb003ec68dd3dcfbb407478ba73253d0.jpg',
    '/f40dee76e463ef67d8cdea9b105b8fef.jpg',
    '/f9926227e5d70c422e3e0fcc2bf00606.jpg',
    '/447778a4898ebb023fc16e3ec03b0da8.jpg'
  ];

  const handleUsernameEdit = () => {
    if (editingUsername) {
      if (tempUsername.trim()) {
        onUpdateUser({ username: tempUsername.trim() });
      }
      setEditingUsername(false);
    } else {
      setEditingUsername(true);
    }
  };

  const handleAvatarSelect = (avatarUrl: string) => {
    onUpdateUser({ avatar: avatarUrl });
    setShowAvatarPicker(false);
  };

  const handleCustomUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onUpdateUser({ avatar: result });
        setShowAvatarPicker(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const getSubscriptionBadge = () => {
    if (user.subscriptionType === 'lifetime') {
      return (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 px-3 py-1 rounded-full flex items-center space-x-1">
          <Crown className="w-3 h-3 text-yellow-900" />
          <span className="text-yellow-900 font-bold text-sm">VIP</span>
        </div>
      );
    } else if (user.subscriptionType === 'monthly') {
      return (
        <div className="bg-gradient-to-r from-blue-400 to-purple-500 px-3 py-1 rounded-full flex items-center space-x-1">
          <Star className="w-3 h-3 text-white" />
          <span className="text-white font-bold text-sm">PRO</span>
        </div>
      );
    }
    return (
      <div className="bg-gradient-to-r from-slate-500 to-slate-600 px-3 py-1 rounded-full">
        <span className="text-white font-bold text-sm">FREE</span>
      </div>
    );
  };

  // Connect TON Wallet
  const handleConnectWallet = async (walletType: 'tonkeeper' | 'telegram') => {
    setShowWalletPicker(false);
    
    try {
      console.log('🔗 Attempting to connect wallet:', walletType);
      
      // Show loading state
      setUser(prev => ({ ...prev, walletConnecting: true }));
      
      const result = await connect(walletType);
      
      if (result.success) {
        alert(`✅ ${walletType === 'telegram' ? 'Telegram Wallet' : 'TonKeeper'} connected successfully!\n\nAddress: ${result.address?.slice(0, 8)}...${result.address?.slice(-6)}`);
      } else {
        throw new Error(result.error || 'Connection failed');
      }
    } catch (error) {
      console.error('Wallet connection error:', error);
      
      let errorMessage = error.message;
      if (errorMessage.includes('timeout')) {
        errorMessage += `\n\n💡 Tips:\n• Make sure ${walletType === 'telegram' ? 'Telegram' : 'TonKeeper'} app is installed\n• Check your internet connection\n• Try switching between WiFi and mobile data`;
      }
      
      alert(`❌ Connection Failed\n\n${errorMessage}`);
    } finally {
      setUser(prev => ({ ...prev, walletConnecting: false }));
    }
  };

  const handleDisconnectWallet = async () => {
    try {
      const result = await disconnect();
      if (result.success) {
        alert('✅ Wallet disconnected successfully!');
      }
    } catch (error) {
      console.error('❌ Disconnect error:', error);
      alert('❌ Failed to disconnect wallet');
    }
  };

  // USDT Withdrawal
  const handleWithdrawUSDT = async () => {
    if (!wallet.isConnected || !wallet.address) {
      alert('❌ Please connect your wallet first');
      return;
    }
    
    if (!withdrawAmount || parseFloat(withdrawAmount) < 1) {
      alert('❌ Minimum withdrawal is $1.00 USDT');
      return;
    }

    const usdtAmount = parseFloat(withdrawAmount);
    const availableUSDT = user.usdtBalance / 1000; // Convert points to USDT
    
    if (availableUSDT < usdtAmount) {
      alert(`❌ Insufficient USDT balance\n\nAvailable: $${availableUSDT.toFixed(2)} USDT\nRequested: $${usdtAmount.toFixed(2)} USDT`);
      return;
    }

    setIsWithdrawing(true);
    
    try {
      // Submit withdrawal request to Supabase
      const { data, error } = await supabase.functions.invoke('withdrawal-processor', {
        body: {
          action: 'request',
          user_telegram_id: user.id,
          amount: usdtAmount,
          currency: 'USDT',
          wallet_address: wallet.address
        }
      });
      
      if (error) throw error;
      
      if (data.success) {
        // Update user balance
        onUpdateUser({ 
          usdtBalance: user.usdtBalance - (usdtAmount * 1000) 
        });
        
        alert(`✅ Withdrawal Request Submitted!\n\n💰 ${usdtAmount} USDT requested\n📋 Request ID: ${data.withdrawal_id}\n\n⏳ Processing within 48 hours\n👨‍💼 Admin approval required`);
        setWithdrawAmount('');
        setShowWithdrawPage(false);
      } else {
        throw new Error(data.error || 'Withdrawal request failed');
      }
    } catch (error) {
      console.error('Withdrawal error:', error);
      alert(`❌ Withdrawal Failed\n\n${error.message}\n\nPlease try again or contact support.`);
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleWithdrawTON = () => {
    if (!user.walletConnected || !user.walletAddress) {
      alert('❌ Please connect your wallet first');
      return;
    }
    
    const amount = prompt('Enter TON amount to withdraw (min 0.1):');
    if (amount && parseFloat(amount) >= 0.1) {
      const tonAmount = parseFloat(amount);
      if (user.tonBalance >= tonAmount) {
        console.log('TON Withdrawal Request:', {
          userId: user.id,
          amount: tonAmount,
          currency: 'TON',
          walletAddress: user.walletAddress,
          timestamp: new Date().toISOString()
        });
        alert(`✅ Withdrawal request submitted!\n${tonAmount} TON to ${user.walletAddress.slice(0, 10)}...\n\n⏳ Processing within 24 hours.`);
      } else {
        alert('❌ Insufficient TON balance');
      }
    }
  };

  // Admin Panel Modal
  if (showAdminPanel) {
    return (
      <AdminPanel 
        adminTelegramId={user.telegramId}
        onClose={() => setShowAdminPanel(false)}
      />
    );
  }

  if (showWithdrawPage) {
    return (
      <div className="space-y-4">
        {/* Back Button */}
        <button
          onClick={() => setShowWithdrawPage(false)}
          className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors"
        >
          <ArrowRight className="w-4 h-4 rotate-180" />
          <span>Back to Settings</span>
        </button>

        {/* Withdraw Page Header */}
        <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-4 border border-green-500/30 backdrop-blur-sm shadow-xl">
          <h2 className="text-xl font-bold text-white mb-2">💰 Withdraw Assets</h2>
          <p className="text-sm text-green-400">Withdraw your earned TON and USDT</p>
        </div>

        {/* Wallet Connection Status */}
        <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-2xl p-4 border border-blue-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center">
            <Wallet className="w-5 h-5 mr-2" />
            Wallet Connection
          </h3>
          
          {wallet.isConnected && wallet.address ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-500/20 rounded-xl border border-green-500/30">
                <div>
                  <div className="text-sm font-bold text-white">Connected</div>
                  <div className="text-xs text-green-400 font-mono">
                    {`${wallet.address.slice(0, 8)}...${wallet.address.slice(-6)}`}
                  </div>
                  <div className="text-xs text-green-300">{wallet.walletType}</div>
                </div>
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <Check className="w-5 h-5 text-white" />
                </div>
              </div>
              
              <button
                onClick={handleDisconnectWallet}
                className="w-full py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-bold text-sm active:scale-95 transition-all flex items-center justify-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Disconnect Wallet</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-slate-700/50 rounded-xl border border-slate-600/50 text-center">
                <div className="text-sm text-slate-400 mb-2">Connect your TON wallet to withdraw</div>
                <div className="text-xs text-slate-500">Supports TonKeeper & Telegram Wallet</div>
              </div>
              
              <button
                onClick={() => setShowWalletPicker(true)}
                disabled={wallet.isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold text-sm active:scale-95 transition-all disabled:opacity-50"
              >
                <Wallet className="w-4 h-4" />
                <span>{wallet.isLoading ? 'Connecting...' : 'Connect TON Wallet'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Balance Display */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-4 border border-blue-500/30 text-center">
            <div className="text-2xl mb-2">💎</div>
            <div className="text-xl font-bold text-white break-words overflow-hidden">{wallet.tonBalance.toFixed(3)}</div>
            <div className="text-xs text-blue-400">TON Balance</div>
          </div>
          
          <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-4 border border-green-500/30 text-center">
            <div className="w-8 h-8 mx-auto mb-2 rounded-full overflow-hidden border border-blue-400/50">
              <img 
                src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                alt="Bear Points"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-xl font-bold text-white break-words overflow-hidden">${(user.usdtBalance / 1000).toFixed(2)}</div>
            <div className="text-xs text-green-400">USDT Available</div>
          </div>
        </div>

        {/* Energy Display */}
        <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-4 border border-blue-500/30 text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <span className="text-2xl">⚡</span>
            <span className="text-lg font-bold text-blue-400">Energy</span>
          </div>
          <div className="text-2xl font-bold text-white">{user.energy}/∞</div>
          <div className="w-full bg-slate-700/50 rounded-full h-2 mt-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-2 rounded-full transition-all w-full"
            ></div>
          </div>
        </div>

        {/* BC18 Token Info */}
        <div className="bg-gradient-to-br from-orange-600/20 to-yellow-600/20 rounded-2xl p-4 border border-orange-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center">
            <span className="text-2xl mr-2">🧸</span>
            BC18 Tokens
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-orange-500/20 rounded-xl border border-orange-500/30">
              <div>
                <div className="text-sm font-bold text-white">Your BC18 Tokens</div>
                <div className="text-xs text-orange-400">{(user.totalPoints / 18000).toFixed(4)} BC18</div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-orange-400">{user.totalPoints.toLocaleString()}</div>
                <div className="text-xs text-slate-400">Points</div>
              </div>
            </div>
            
            <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-600/50">
              <div className="text-xs text-slate-400 space-y-1">
                <div>🔒 BC18 tokens are locked until TGE (Token Generation Event)</div>
                <div>📊 18,000 points = 1 BC18 token</div>
                <div>🚀 Withdrawals available after TGE announcement</div>
              </div>
            </div>
          </div>
        </div>

        {/* Withdraw Buttons */}
        <div className="space-y-4">
          {/* USDT Withdrawal Input */}
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-600/50">
            <div className="text-sm text-slate-400 mb-2">USDT Withdrawal Amount</div>
            <div className="flex space-x-2">
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="1.00"
                min="1"
                max={(user.usdtBalance / 1000).toFixed(2)}
                step="0.01"
                className="flex-1 px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none"
              />
              <button
                onClick={handleWithdrawUSDT}
                disabled={!wallet.isConnected || !withdrawAmount || parseFloat(withdrawAmount) < 1 || isWithdrawing}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                  wallet.isConnected && withdrawAmount && parseFloat(withdrawAmount) >= 1 && !isWithdrawing
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white active:scale-95'
                    : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isWithdrawing ? (
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Sending...</span>
                  </div>
                ) : (
                  '💵 Withdraw'
                )}
              </button>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Available: ${(user.usdtBalance / 1000).toFixed(2)} USDT • Min: $1.00
            </div>
          </div>

          {/* Withdrawal Info */}
          <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-600/50">
            <div className="text-xs text-slate-400 space-y-1">
              <div>💡 Minimum withdrawal: $1.00 USDT</div>
              <div>⚡ Instant blockchain transfer</div>
              <div>⏱️ Processing time: 5-10 minutes</div>
              <div>💰 No withdrawal fees</div>
              <div>🔒 Secure TON blockchain transaction</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Wallet Picker Modal
  if (showWalletPicker) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 w-full max-w-sm border border-slate-600/50 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Choose Wallet</h3>
            <button
              onClick={() => setShowWalletPicker(false)}
              className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => handleConnectWallet('tonkeeper')}
              disabled={wallet.isLoading || user.walletConnecting}
              className="w-full p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white font-bold flex items-center justify-center space-x-3 active:scale-95 transition-all disabled:opacity-50 hover:shadow-lg"
            >
              <span className="text-2xl">💎</span>
              <div className="text-left">
                <div className="font-bold">
                  {wallet.isLoading || user.walletConnecting ? 'Connecting...' : 'TonKeeper'}
                </div>
                <div className="text-xs opacity-80">
                  {wallet.isLoading || user.walletConnecting ? 'Opening app...' : 'Most popular TON wallet'}
                </div>
              </div>
            </button>
            
            <button
              onClick={() => handleConnectWallet('telegram')}
              disabled={wallet.isLoading || user.walletConnecting}
              className="w-full p-4 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl text-white font-bold flex items-center justify-center space-x-3 active:scale-95 transition-all disabled:opacity-50 hover:shadow-lg"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
                <img 
                  src="https://telegram.org/img/t_logo.png" 
                  alt="Telegram Wallet"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling.style.display = 'block';
                  }}
                />
                <span className="text-2xl hidden">✈️</span>
              </div>
              <div className="text-left">
                <div className="font-bold">
                  {wallet.isLoading || user.walletConnecting ? 'Connecting...' : 'Telegram Wallet'}
                </div>
                <div className="text-xs opacity-80">
                  {wallet.isLoading || user.walletConnecting ? 'Opening Telegram...' : 'Built into Telegram'}
                </div>
              </div>
            </button>
          </div>

          {(wallet.isLoading || user.walletConnecting) && (
            <div className="mt-4 text-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <div className="text-sm text-slate-400">Opening wallet app...</div>
              <div className="text-xs text-slate-500 mt-1">This may take a few seconds</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* BEAR MINER PROFILE SECTION - TOP PRIORITY */}
      <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 rounded-2xl p-4 border border-yellow-400/30 backdrop-blur-xl shadow-xl">
        {/* Profile Picture */}
        <div className="flex flex-col items-center mb-4">
          <div className="relative mb-3">
            <div className="w-20 h-20 rounded-full overflow-hidden border-3 border-yellow-400/60 shadow-xl">
              <img 
                src={user.avatar || '/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg'} 
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <button
              onClick={() => setShowAvatarPicker(true)}
              className="absolute -bottom-1 -right-1 w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg border-2 border-white/20 hover:scale-110 transition-transform"
            >
              <Camera className="w-3 h-3 text-white" />
            </button>
          </div>

          {/* Username */}
          {editingUsername ? (
            <div className="flex items-center space-x-2 mb-2">
              <input
                type="text"
                value={tempUsername}
                onChange={(e) => setTempUsername(e.target.value)}
                className="bg-slate-700/50 text-white px-2 py-1 rounded-lg border border-slate-600/50 font-bold text-lg text-center"
                autoFocus
              />
              <button
                onClick={handleUsernameEdit}
                className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
              >
                <Check className="w-3 h-3 text-white" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 mb-2">
              <h2 className="text-lg font-bold text-white">{user.username || 'Bear Miner'}</h2>
              <button
                onClick={handleUsernameEdit}
                className="w-5 h-5 bg-slate-700/50 rounded-full flex items-center justify-center hover:bg-slate-600/50 transition-colors"
              >
                <Edit3 className="w-2 h-2 text-slate-300" />
              </button>
            </div>
          )}
          
          {/* Subscription Badge */}
          {getSubscriptionBadge()}
        </div>

        {/* MAIN STATS GRID - 3 COLUMNS */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Level */}
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <Trophy className="w-6 h-6 text-yellow-900" />
            </div>
            <div className="text-xl font-bold text-white mb-1">{user.level}</div>
            <div className="text-xs text-yellow-400 font-medium">Level</div>
          </div>
          
          {/* Points */}
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
              <div className="w-8 h-8 rounded-full overflow-hidden">
                <img 
                  src="/c2d7d80155e1f6b3cb78e79cf6f88ae7.jpg" 
                  alt="Bear Points"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="text-xl font-bold text-white mb-1">
              {user.totalPoints >= 1000 ? `${(user.totalPoints / 1000).toFixed(0)}K` : user.totalPoints.toLocaleString()}
            </div>
            <div className="text-xs text-blue-400 font-medium">Points</div>
          </div>
          
          {/* TON Balance */}
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-lg">💎</span>
            </div>
            <div className="text-xl font-bold text-white mb-1">{user.tonBalance.toFixed(2)}</div>
            <div className="text-xs text-green-400 font-medium">TON</div>
          </div>
        </div>
      </div>

      {/* BEAR IDENTITY SECTION */}
      <div className="bg-gradient-to-br from-orange-600/20 to-red-600/20 rounded-2xl p-4 border border-orange-500/30 backdrop-blur-sm shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center">
          <span className="text-2xl mr-2">🐻</span>
          Bear Identity
        </h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
            <div>
              <div className="text-sm text-slate-400">Bear Type</div>
              <div className="text-lg font-bold text-orange-400">Crypto Mining Bear</div>
            </div>
            <div className="text-2xl">🐻</div>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
            <div>
              <div className="text-sm text-slate-400">Mining Power</div>
              <div className="text-lg font-bold text-blue-400">Level {user.level} Efficiency</div>
            </div>
            <div className="text-2xl">⚡</div>
          </div>
        </div>
      </div>

      {/* Wallet & Withdraw Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => wallet.isConnected ? handleDisconnectWallet() : setShowWalletPicker(true)}
          disabled={wallet.isLoading}
          className={`p-4 rounded-2xl font-bold text-sm transition-all shadow-lg disabled:opacity-50 ${
            wallet.isConnected
              ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
              : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white active:scale-95'
          }`}
        >
          <div className="flex flex-col items-center space-y-2">
            <Wallet className="w-6 h-6" />
            <span>
              {wallet.isLoading ? 'Connecting...' : 
               wallet.isConnected ? '✅ Connected' : 'Connect Wallet'}
            </span>
          </div>
        </button>

        <button
          onClick={() => setShowWithdrawPage(true)}
          className="p-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-2xl font-bold text-sm shadow-lg active:scale-95 transition-all"
        >
          <div className="flex flex-col items-center space-y-2">
            <Download className="w-6 h-6" />
            <span>Withdraw</span>
          </div>
        </button>
      </div>

      {/* Subscription - Compact */}
      {user.subscriptionType === 'none' && (
        <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-4 border border-blue-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3">💳 Upgrade</h3>
          
          <div className="space-y-2">
            <button 
              onClick={() => onUpdateUser({ subscriptionType: 'monthly', isSubscriber: true })}
              className="w-full p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white font-bold flex items-center justify-between text-sm"
            >
              <div className="text-left">
                <div className="font-bold">BearCrypto Pro</div>
                <div className="text-xs opacity-80">40% bonus mining</div>
              </div>
              <div className="text-right">
                <div className="font-bold">$1/month</div>
              </div>
            </button>
            
            <button 
              onClick={() => onUpdateUser({ subscriptionType: 'lifetime', isSubscriber: true })}
              className="w-full p-3 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-xl text-white font-bold flex items-center justify-between text-sm"
            >
              <div className="text-left">
                <div className="font-bold flex items-center">
                  <Crown className="w-3 h-3 mr-1" />
                  Lifetime VIP
                </div>
                <div className="text-xs opacity-80">50% bonus + whitelist</div>
              </div>
              <div className="text-right">
                <div className="font-bold">$5 once</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ADMIN ACCESS - Only visible to authorized admins */}
      {user.telegramId === '1004008616' && isAuthorizedAdmin(user.telegramId) && (
        <div className="bg-gradient-to-br from-red-600/20 to-pink-600/20 rounded-2xl p-4 border border-red-500/30 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-red-400" />
            🛡️ Admin Access
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-red-500/20 rounded-xl border border-red-500/30">
              <div>
                <div className="text-sm font-bold text-white">{getAdminInfo(user.telegramId)?.username || 'Admin'}</div>
                <div className="text-xs text-red-400">{getAdminInfo(user.telegramId)?.role || 'Administrator'}</div>
                <div className="text-xs text-slate-400">🔒 SECURE ID: {user.telegramId}</div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-red-400">🛡️</div>
                <div className="text-xs text-slate-400">Full Access</div>
              </div>
            </div>
            
            <button
              onClick={() => setShowAdminPanel(true)}
              className="w-full py-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-bold text-lg shadow-2xl active:scale-95 transition-all border-2 border-red-400"
            >
              <div className="flex items-center justify-center space-x-2">
                <Shield className="w-4 h-4" />
                <span>🛡️ OPEN ADMIN PANEL</span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* App Preferences - Compact */}
      <div className="bg-gradient-to-br from-slate-600/20 to-slate-700/20 rounded-2xl p-4 border border-slate-500/30 backdrop-blur-sm shadow-xl">
        <h3 className="text-lg font-bold text-white mb-3">⚙️ Preferences</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-slate-400" />
              <span className="text-white font-medium text-sm">Sound Effects</span>
            </div>
            <button
              onClick={() => onUpdateUser({ soundEnabled: !user.soundEnabled })}
              className={`w-10 h-5 rounded-full transition-all ${
                user.soundEnabled ? 'bg-green-500' : 'bg-slate-600'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                user.soundEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`}></div>
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Vibrate className="w-4 h-4 text-slate-400" />
              <span className="text-white font-medium text-sm">Haptic Feedback</span>
            </div>
            <button
              onClick={() => onUpdateUser({ hapticsEnabled: !user.hapticsEnabled })}
              className={`w-10 h-5 rounded-full transition-all ${
                user.hapticsEnabled ? 'bg-green-500' : 'bg-slate-600'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                user.hapticsEnabled ? 'translate-x-5' : 'translate-x-0.5'
              }`}></div>
            </button>
          </div>
        </div>
      </div>

      {/* Avatar Picker Modal */}
      {showAvatarPicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 w-full max-w-md border border-slate-600/50 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Choose Avatar</h3>
              <button
                onClick={() => setShowAvatarPicker(false)}
                className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Custom Upload */}
            <div className="mb-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleCustomUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl text-white font-bold flex items-center justify-center space-x-2"
              >
                <Upload className="w-5 h-5" />
                <span>Upload from Gallery</span>
              </button>
            </div>

            {/* Bear Avatars Grid */}
            <div className="grid grid-cols-3 gap-3">
              {bearAvatars.map((avatar, index) => (
                <button
                  key={index}
                  onClick={() => handleAvatarSelect(avatar)}
                  className="relative w-full aspect-square rounded-xl overflow-hidden border-2 border-slate-600/50 hover:border-yellow-400/60 transition-all hover:scale-105"
                >
                  <img 
                    src={avatar} 
                    alt={`Bear Avatar ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.log(`Failed to load image: ${avatar}`);
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  {user.avatar === avatar && (
                    <div className="absolute inset-0 bg-yellow-400/20 flex items-center justify-center">
                      <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                        <Check className="w-5 h-5 text-yellow-900" />
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};