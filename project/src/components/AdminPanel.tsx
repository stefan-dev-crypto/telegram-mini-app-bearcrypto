import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Users, 
  DollarSign, 
  Target, 
  CheckCircle, 
  XCircle, 
  Clock,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
  Search,
  Plus,
  Minus,
  Edit3,
  Wallet,
  Zap,
  Star,
  UserPlus,
  Settings,
  MoreVertical
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AdminPanelProps {
  adminTelegramId: string;
  onClose: () => void;
}

interface AdminInfo {
  telegramId: string;
  username: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions: string[];
}

interface DashboardStats {
  total_users: number;
  total_withdrawals: number;
  pending_withdrawals: number;
  total_predictions: number;
  total_bets: number;
  total_volume: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  currency: string;
  wallet_address: string;
  status: string;
  created_at: string;
  users: {
    telegram_id: string;
    username: string;
  };
}

interface User {
  id: string;
  telegram_id: string;
  username: string;
  level: number;
  energy: number;
  max_energy: number;
  points: number;
  total_points: number;
  referrals: number;
  wallet_address: string | null;
  ton_balance: number;
  usdt_balance: number;
  subscription_type: string;
  created_at: string;
  last_claim: string;
}

interface Prediction {
  id: string;
  title: string;
  status: string;
  total_pool: number;
  traders: number;
  end_date: string;
  result: string | null;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ adminTelegramId, onClose }) => {
  // STRICT ADMIN AUTHORIZATION - ONLY SPECIFIC TELEGRAM IDS
  const getAdminInfo = (telegramId: string): AdminInfo | null => {
    const AUTHORIZED_ADMINS = [
      {
        telegramId: '1004008616', // Lord_Boffin - ONLY THIS ID HAS ACCESS
        username: 'Lord_Boffin',
        firstName: 'Lord',
        lastName: 'Boffin',
        role: 'Super Administrator',
        permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics', 'add_admins']
      }
      // NO OTHER USERS HAVE ACCESS - PERIOD!
    ];
    
    const admin = AUTHORIZED_ADMINS.find(admin => admin.telegramId === telegramId);
    
    // SECURITY LOG - Only log for actual admin access attempts
    if (admin) {
      console.log('✅ ADMIN ACCESS GRANTED:', {
        telegramId,
        username: admin.username,
        role: admin.role,
        timestamp: new Date().toISOString()
      });
    } else {
      console.warn('❌ UNAUTHORIZED ADMIN ACCESS ATTEMPT:', {
        telegramId,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });
    }
    
    return admin;
  };

  const adminInfo = getAdminInfo(adminTelegramId);
  
  // SECURITY CHECK - BLOCK UNAUTHORIZED ACCESS IMMEDIATELY
  if (!adminInfo) {
    return (
      <div className="fixed inset-0 bg-slate-900/98 flex items-center justify-center z-50 backdrop-blur-sm">
        <div className="bg-white rounded-lg p-8 text-center border border-slate-200 shadow-xl max-w-md mx-4">
          <div className="w-16 h-16 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-2xl font-semibold text-slate-900 mb-2">Access Denied</h3>
          <p className="text-slate-600 mb-4">You don't have administrator privileges to access this panel.</p>
          <p className="text-xs text-slate-500 mb-8">
            Unauthorized access attempts are logged and monitored.
          </p>
          <button 
            onClick={onClose} 
            className="w-full py-3 px-4 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
          >
            Return
          </button>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<'dashboard' | 'withdrawals' | 'users' | 'predictions'>('dashboard');
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<string | null>(null);

  // Load dashboard data
  const loadDashboard = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Mock data for now - replace with actual Supabase calls
      setDashboardStats({
        total_users: 15847,
        total_withdrawals: 342,
        pending_withdrawals: 23,
        total_predictions: 156,
        total_bets: 8934,
        total_volume: '2847.6'
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Load withdrawals
  const loadWithdrawals = async () => {
    try {
      setIsLoading(true);
      
      // Mock data - replace with actual Supabase calls
      setWithdrawals([
        {
          id: '1',
          amount: 50.00,
          currency: 'USDT',
          wallet_address: 'UQD...abc123',
          status: 'pending',
          created_at: new Date().toISOString(),
          users: { telegram_id: '123456789', username: 'CryptoBear' }
        },
        {
          id: '2',
          amount: 25.50,
          currency: 'USDT',
          wallet_address: 'UQD...def456',
          status: 'pending',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          users: { telegram_id: '987654321', username: 'MiningMaster' }
        }
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Load users
  const loadUsers = async () => {
    try {
      setIsLoading(true);
      
      // Mock data - replace with actual Supabase calls
      setUsers([
        {
          id: '1',
          telegram_id: '123456789',
          username: 'CryptoBear',
          level: 15,
          energy: 800,
          max_energy: 1000,
          points: 2847000,
          total_points: 2847000,
          referrals: 45,
          wallet_address: 'UQD...abc123',
          ton_balance: 158.4,
          usdt_balance: 2847,
          subscription_type: 'lifetime',
          created_at: '2024-01-15T10:30:00Z',
          last_claim: new Date().toISOString()
        },
        {
          id: '2',
          telegram_id: '987654321',
          username: 'MiningMaster',
          level: 12,
          energy: 600,
          max_energy: 800,
          points: 1923000,
          total_points: 1923000,
          referrals: 32,
          wallet_address: 'UQD...def456',
          ton_balance: 106.8,
          usdt_balance: 1923,
          subscription_type: 'monthly',
          created_at: '2024-02-20T14:15:00Z',
          last_claim: new Date(Date.now() - 7200000).toISOString()
        }
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Load predictions
  const loadPredictions = async () => {
    try {
      setIsLoading(true);
      
      // Mock data - replace with actual Supabase calls
      setPredictions([
        {
          id: '1',
          title: 'Bitcoin to reach $120,000 by March 2025?',
          status: 'active',
          total_pool: 1247.8,
          traders: 2949,
          end_date: '2025-03-31T23:59:59Z',
          result: null
        },
        {
          id: '2',
          title: 'TON to reach $10 by end of 2025?',
          status: 'resolved',
          total_pool: 892.3,
          traders: 1876,
          end_date: '2024-12-31T23:59:59Z',
          result: 'yes'
        }
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Process withdrawal
  const processWithdrawal = async (withdrawalId: string, status: 'approved' | 'rejected') => {
    try {
      // Update withdrawal status
      setWithdrawals(prev => 
        prev.map(w => 
          w.id === withdrawalId 
            ? { ...w, status } 
            : w
        )
      );
      
      alert(`Withdrawal ${status} successfully`);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  // Resolve prediction
  const resolvePrediction = async (predictionId: string, result: 'yes' | 'no') => {
    try {
      // Update prediction status
      setPredictions(prev => 
        prev.map(p => 
          p.id === predictionId 
            ? { ...p, status: 'resolved', result } 
            : p
        )
      );
      
      alert(`Prediction resolved as "${result.toUpperCase()}"`);
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  // Update user data
  const updateUserData = async (userId: string, field: string, value: number) => {
    try {
      setUsers(prev => 
        prev.map(user => 
          user.id === userId 
            ? { ...user, [field]: Math.max(0, value) }
            : user
        )
      );
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  // Load data based on active tab
  useEffect(() => {
    switch (activeTab) {
      case 'dashboard':
        loadDashboard();
        break;
      case 'withdrawals':
        loadWithdrawals();
        break;
      case 'users':
        loadUsers();
        break;
      case 'predictions':
        loadPredictions();
        break;
    }
  }, [activeTab]);

  // Filter data based on search
  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.telegram_id.includes(searchTerm)
  );

  const filteredWithdrawals = withdrawals.filter(withdrawal =>
    withdrawal.users.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    withdrawal.users.telegram_id.includes(searchTerm)
  );

  return (
    <div className="fixed inset-0 bg-slate-800 z-50 overflow-hidden">
      {/* Header - Compact like in screenshots */}
      <div className="bg-gradient-to-r from-red-500 to-red-600 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Shield className="w-5 h-5 text-white" />
            <div>
              <h1 className="text-lg font-bold text-white">🐻 BearCrypto Admin</h1>
              <p className="text-red-100 text-xs">Welcome, {adminInfo.firstName} {adminInfo.lastName}</p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-white font-medium text-sm">{adminInfo.role}</div>
            <div className="text-red-200 text-xs">ID: {adminInfo.telegramId}</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation - Compact */}
      <div className="bg-slate-700 px-4 py-2">
        <div className="flex space-x-1 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'withdrawals', label: 'Withdrawals', icon: DollarSign },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'predictions', label: 'Predictions', icon: Target }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg font-medium transition-all whitespace-nowrap text-sm ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Bar */}
      {(activeTab === 'users' || activeTab === 'withdrawals') && (
        <div className="bg-slate-700 px-4 py-2 border-t border-slate-600">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-10 pr-4 py-2 bg-slate-600 text-white rounded-lg border border-slate-500 focus:border-blue-500 focus:outline-none text-sm"
            />
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-3">
        {error && (
          <div className="mb-3 p-3 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-red-400 text-sm">{error}</span>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 text-blue-400 animate-spin" />
          </div>
        )}

        {/* Dashboard Tab - Compact Grid */}
        {activeTab === 'dashboard' && dashboardStats && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center space-x-2 mb-1">
                  <Users className="w-4 h-4 text-blue-400" />
                  <span className="text-blue-400 font-medium text-sm">Total Users</span>
                </div>
                <div className="text-xl font-bold text-white">{dashboardStats.total_users.toLocaleString()}</div>
              </div>

              <div className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center space-x-2 mb-1">
                  <DollarSign className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 font-medium text-sm">Total Volume</span>
                </div>
                <div className="text-xl font-bold text-white">{dashboardStats.total_volume} TON</div>
              </div>

              <div className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center space-x-2 mb-1">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  <span className="text-yellow-400 font-medium text-sm">Pending</span>
                </div>
                <div className="text-xl font-bold text-white">{dashboardStats.pending_withdrawals}</div>
              </div>

              <div className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center space-x-2 mb-1">
                  <Target className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-400 font-medium text-sm">Predictions</span>
                </div>
                <div className="text-xl font-bold text-white">{dashboardStats.total_predictions}</div>
              </div>
            </div>

            <div className="bg-slate-700 rounded-lg p-3 border border-slate-600">
              <h3 className="text-lg font-bold text-white mb-2 flex items-center">
                <TrendingUp className="w-4 h-4 mr-2" />
                Platform Overview
              </h3>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-xl font-bold text-blue-400">{dashboardStats.total_bets.toLocaleString()}</div>
                  <div className="text-xs text-slate-400">Total Bets</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-green-400">{dashboardStats.total_withdrawals}</div>
                  <div className="text-xs text-slate-400">Withdrawals</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab - Compact with Admin Controls */}
        {activeTab === 'users' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">User Management</h3>
              <div className="text-xs text-slate-400">
                {filteredUsers.length} of {users.length} users
              </div>
            </div>

            {filteredUsers.map((user) => (
              <div key={user.id} className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{user.username}</div>
                      <div className="text-slate-400 text-xs">ID: {user.telegram_id}</div>
                      <div className="text-slate-500 text-xs">
                        Joined: {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`px-2 py-1 rounded text-xs font-bold ${
                    user.subscription_type === 'lifetime' ? 'bg-yellow-500/20 text-yellow-400' :
                    user.subscription_type === 'monthly' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-slate-500/20 text-slate-400'
                  }`}>
                    {user.subscription_type.toUpperCase()}
                  </div>
                </div>

                {/* User Stats Grid */}
                <div className="grid grid-cols-4 gap-2 mb-3 text-center">
                  <div>
                    <div className="text-sm font-bold text-yellow-400">Lv.{user.level}</div>
                    <div className="text-xs text-slate-400">Level</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-blue-400">{(user.total_points / 1000).toFixed(0)}K</div>
                    <div className="text-xs text-slate-400">Points</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-green-400">{user.ton_balance.toFixed(2)}</div>
                    <div className="text-xs text-slate-400">TON</div>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-purple-400">{user.referrals}</div>
                    <div className="text-xs text-slate-400">Referrals</div>
                  </div>
                </div>

                {/* Admin Controls */}
                <div className="space-y-2">
                  {/* Points Control */}
                  <div className="flex items-center justify-between bg-slate-600 rounded p-2">
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span className="text-white text-sm">Points: {user.points.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => updateUserData(user.id, 'points', user.points - 1000)}
                        className="w-6 h-6 bg-red-500 text-white rounded flex items-center justify-center hover:bg-red-600"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateUserData(user.id, 'points', user.points + 1000)}
                        className="w-6 h-6 bg-green-500 text-white rounded flex items-center justify-center hover:bg-green-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* USDT Control */}
                  <div className="flex items-center justify-between bg-slate-600 rounded p-2">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-green-400" />
                      <span className="text-white text-sm">USDT: {user.usdt_balance}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => updateUserData(user.id, 'usdt_balance', user.usdt_balance - 10)}
                        className="w-6 h-6 bg-red-500 text-white rounded flex items-center justify-center hover:bg-red-600"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateUserData(user.id, 'usdt_balance', user.usdt_balance + 10)}
                        className="w-6 h-6 bg-green-500 text-white rounded flex items-center justify-center hover:bg-green-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Energy Control */}
                  <div className="flex items-center justify-between bg-slate-600 rounded p-2">
                    <div className="flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-blue-400" />
                      <span className="text-white text-sm">Energy: {user.energy}/{user.max_energy}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => updateUserData(user.id, 'energy', user.energy - 100)}
                        className="w-6 h-6 bg-red-500 text-white rounded flex items-center justify-center hover:bg-red-600"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateUserData(user.id, 'energy', user.max_energy)}
                        className="w-6 h-6 bg-blue-500 text-white rounded flex items-center justify-center hover:bg-blue-600"
                      >
                        <Zap className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateUserData(user.id, 'energy', user.energy + 100)}
                        className="w-6 h-6 bg-green-500 text-white rounded flex items-center justify-center hover:bg-green-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Level Control */}
                  <div className="flex items-center justify-between bg-slate-600 rounded p-2">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                      <span className="text-white text-sm">Level: {user.level}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => updateUserData(user.id, 'level', user.level - 1)}
                        className="w-6 h-6 bg-red-500 text-white rounded flex items-center justify-center hover:bg-red-600"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => updateUserData(user.id, 'level', user.level + 1)}
                        className="w-6 h-6 bg-green-500 text-white rounded flex items-center justify-center hover:bg-green-600"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {user.wallet_address && (
                  <div className="mt-2 p-2 bg-slate-600 rounded text-xs">
                    <div className="text-slate-400">Wallet:</div>
                    <div className="text-white font-mono">
                      {user.wallet_address.slice(0, 10)}...{user.wallet_address.slice(-6)}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Withdrawals Tab - Compact */}
        {activeTab === 'withdrawals' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Withdrawal Requests</h3>
              <div className="text-xs text-slate-400">
                {filteredWithdrawals.length} requests
              </div>
            </div>

            {filteredWithdrawals.map((withdrawal) => (
              <div key={withdrawal.id} className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                        <Wallet className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <div className="text-white font-bold text-sm">
                          ${withdrawal.amount.toFixed(2)} {withdrawal.currency}
                        </div>
                        <div className="text-slate-400 text-xs">
                          {withdrawal.users.username} ({withdrawal.users.telegram_id})
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-xs text-slate-400 space-y-1">
                      <div>Wallet: {withdrawal.wallet_address.slice(0, 15)}...</div>
                      <div>Requested: {new Date(withdrawal.created_at).toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className={`px-2 py-1 rounded text-xs font-bold ${
                      withdrawal.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      withdrawal.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {withdrawal.status.toUpperCase()}
                    </div>

                    {withdrawal.status === 'pending' && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => processWithdrawal(withdrawal.id, 'approved')}
                          className="w-8 h-8 bg-green-500 text-white rounded flex items-center justify-center hover:bg-green-600"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => processWithdrawal(withdrawal.id, 'rejected')}
                          className="w-8 h-8 bg-red-500 text-white rounded flex items-center justify-center hover:bg-red-600"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Predictions Tab - Compact */}
        {activeTab === 'predictions' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Prediction Markets</h3>
              <div className="text-xs text-slate-400">
                {predictions.length} markets
              </div>
            </div>

            {predictions.map((prediction) => (
              <div key={prediction.id} className="bg-slate-700 rounded-lg p-3 border border-slate-600">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-white font-bold text-sm mb-1">{prediction.title}</div>
                    <div className="flex items-center space-x-3 text-xs text-slate-400">
                      <span>Pool: {prediction.total_pool} TON</span>
                      <span>Traders: {prediction.traders}</span>
                      <span>Ends: {new Date(prediction.end_date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className={`px-2 py-1 rounded text-xs font-bold ${
                      prediction.status === 'active' ? 'bg-green-500/20 text-green-400' :
                      prediction.status === 'resolved' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {prediction.status.toUpperCase()}
                    </div>

                    {prediction.status === 'active' && new Date(prediction.end_date) <= new Date() && (
                      <div className="flex space-x-1">
                        <button
                          onClick={() => resolvePrediction(prediction.id, 'yes')}
                          className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                        >
                          YES
                        </button>
                        <button
                          onClick={() => resolvePrediction(prediction.id, 'no')}
                          className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                        >
                          NO
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};