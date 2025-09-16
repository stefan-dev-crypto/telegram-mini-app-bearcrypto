import React, { useState } from 'react';
import { Wallet, LogOut, Send, Copy, CheckCircle, AlertCircle } from 'lucide-react';
import { useWallet } from '../hooks/useWallet';

interface WalletSystemProps {
  userId: string;
  usdtBalance: number;
  onBalanceUpdate: (newBalance: number) => void;
}

export const WalletSystem: React.FC<WalletSystemProps> = ({ 
  userId, 
  usdtBalance, 
  onBalanceUpdate 
}) => {
  const { wallet, connect, disconnect, withdrawUSDT } = useWallet(userId);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [copied, setCopied] = useState(false);
  const [withdrawStatus, setWithdrawStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleConnect = async () => {
    const result = await connect();
    if (result.success) {
      console.log('Wallet connected successfully');
    } else {
      console.error('Wallet connection failed:', result.error);
    }
  };

  const handleDisconnect = async () => {
    const result = await disconnect();
    if (result.success) {
      console.log('Wallet disconnected successfully');
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !withdrawAddress) return;
    
    setWithdrawStatus('loading');
    const amount = parseFloat(withdrawAmount);
    
    const result = await withdrawUSDT(amount, withdrawAddress);
    
    if (result.success) {
      setWithdrawStatus('success');
      onBalanceUpdate(usdtBalance - amount);
      setWithdrawAmount('');
      setWithdrawAddress('');
      setTimeout(() => {
        setShowWithdraw(false);
        setWithdrawStatus('idle');
      }, 2000);
    } else {
      setWithdrawStatus('error');
      setTimeout(() => setWithdrawStatus('idle'), 3000);
    }
  };

  const copyAddress = () => {
    if (wallet.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4">
      {/* Wallet Connection Status */}
      <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-lg p-4 border border-blue-500/30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Wallet className="w-5 h-5 text-blue-400" />
            <div>
              <div className="text-sm font-semibold text-white">TON Wallet</div>
              <div className="text-xs text-blue-400">
                {wallet.isConnected ? 'Connected ✅' : 'Not connected'}
              </div>
            </div>
          </div>
          {wallet.isConnected && wallet.address && (
            <button
              onClick={copyAddress}
              className="flex items-center space-x-1 px-3 py-1.5 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
            >
              {copied ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400" />
              )}
              <span className="text-xs text-slate-400">
                {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
              </span>
            </button>
          )}
        </div>

        {!wallet.isConnected ? (
          <button
            onClick={handleConnect}
            disabled={wallet.isLoading}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            {wallet.isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Connecting...</span>
              </div>
            ) : (
              '🔗 Connect TON Wallet'
            )}
          </button>
        ) : (
          <div className="space-y-3">
            {/* Balance Display */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-yellow-400">{wallet.tonBalance.toFixed(3)}</div>
                <div className="text-xs text-slate-400">TON Balance</div>
              </div>
              <div className="bg-slate-700/50 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-green-400">${(usdtBalance / 10000).toFixed(2)}</div>
                <div className="text-xs text-slate-400">USDT Balance</div>
              </div>
            </div>

            {/* Withdraw Button */}
            <button
              onClick={() => setShowWithdraw(true)}
              disabled={usdtBalance < 1000} // Minimum 0.1 USDT
              className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium shadow-lg active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-center space-x-2">
                <Send className="w-4 h-4" />
                <span>Withdraw USDT</span>
              </div>
            </button>
            
            {/* Disconnect Button */}
            <button
              onClick={handleDisconnect}
              className="w-full py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg font-medium shadow-lg active:scale-95 transition-all flex items-center justify-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Disconnect Wallet</span>
            </button>
          </div>
        )}
      </div>

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-sm border border-slate-600">
            <h3 className="text-lg font-bold text-white mb-4">Withdraw USDT</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 block mb-2">Amount (USDT)</label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  min="0.1"
                  max={(usdtBalance / 10000).toFixed(2)}
                  step="0.01"
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none"
                />
                <div className="text-xs text-slate-500 mt-1">
                  Available: ${(usdtBalance / 10000).toFixed(2)} USDT
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 block mb-2">Wallet Address</label>
                <input
                  type="text"
                  value={withdrawAddress}
                  onChange={(e) => setWithdrawAddress(e.target.value)}
                  placeholder="Enter USDT wallet address"
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-green-500 focus:outline-none"
                />
              </div>

              {withdrawStatus === 'error' && (
                <div className="flex items-center space-x-2 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>Withdrawal failed. Please try again.</span>
                </div>
              )}

              {withdrawStatus === 'success' && (
                <div className="flex items-center space-x-2 text-green-400 text-sm">
                  <CheckCircle className="w-4 h-4" />
                  <span>Withdrawal request submitted!</span>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowWithdraw(false)}
                  className="flex-1 py-2 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWithdraw}
                  disabled={!withdrawAmount || !withdrawAddress || withdrawStatus === 'loading'}
                  className="flex-1 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium active:scale-95 transition-all disabled:opacity-50"
                >
                  {withdrawStatus === 'loading' ? 'Processing...' : 'Withdraw'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};