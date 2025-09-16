import React, { useState } from 'react';
import { Shield, Plus, Trash2, Edit3, Check, X, Users, Crown } from 'lucide-react';

interface AdminUser {
  telegramId: string;
  username: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions: string[];
  isActive: boolean;
}

interface AdminManagementProps {
  currentAdmins: AdminUser[];
  onAddAdmin: (admin: AdminUser) => void;
  onRemoveAdmin: (telegramId: string) => void;
  onUpdateAdmin: (telegramId: string, updates: Partial<AdminUser>) => void;
}

export const AdminManagement: React.FC<AdminManagementProps> = ({
  currentAdmins,
  onAddAdmin,
  onRemoveAdmin,
  onUpdateAdmin
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAdmin, setNewAdmin] = useState<Partial<AdminUser>>({
    telegramId: '',
    username: '',
    firstName: '',
    lastName: '',
    role: 'Administrator',
    permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics'],
    isActive: true
  });

  const handleAddAdmin = () => {
    if (newAdmin.telegramId && newAdmin.username && newAdmin.firstName && newAdmin.lastName) {
      onAddAdmin(newAdmin as AdminUser);
      setNewAdmin({
        telegramId: '',
        username: '',
        firstName: '',
        lastName: '',
        role: 'Administrator',
        permissions: ['manage_withdrawals', 'manage_users', 'resolve_predictions', 'view_analytics'],
        isActive: true
      });
      setShowAddForm(false);
    }
  };

  const availablePermissions = [
    { id: 'manage_withdrawals', label: 'Manage Withdrawals', icon: '💰' },
    { id: 'manage_users', label: 'Manage Users', icon: '👥' },
    { id: 'resolve_predictions', label: 'Resolve Predictions', icon: '🎯' },
    { id: 'view_analytics', label: 'View Analytics', icon: '📊' },
    { id: 'add_admins', label: 'Add Admins', icon: '👑' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Shield className="w-6 h-6 text-red-400" />
          <h2 className="text-xl font-bold text-white">Admin Management</h2>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          disabled={currentAdmins.length >= 5}
          className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold text-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Admin ({currentAdmins.length}/5)</span>
          </div>
        </button>
      </div>

      {/* Current Admins List */}
      <div className="space-y-3">
        {currentAdmins.map((admin) => (
          <div key={admin.telegramId} className="bg-slate-700/30 rounded-xl p-4 border border-slate-600/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-lg font-bold text-white">
                    {admin.firstName} {admin.lastName}
                  </div>
                  <div className="text-sm text-slate-400">@{admin.username}</div>
                  <div className="text-xs text-red-400">{admin.role}</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                  admin.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {admin.isActive ? 'Active' : 'Inactive'}
                </div>
                
                {admin.role !== 'Super Administrator' && (
                  <button
                    onClick={() => onRemoveAdmin(admin.telegramId)}
                    className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            
            {/* Permissions */}
            <div className="mt-3 flex flex-wrap gap-2">
              {admin.permissions.map((permission) => {
                const perm = availablePermissions.find(p => p.id === permission);
                return perm ? (
                  <div key={permission} className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium">
                    {perm.icon} {perm.label}
                  </div>
                ) : null;
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Add Admin Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 w-full max-w-md border border-slate-600/50 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Add New Admin</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 block mb-2">Telegram ID</label>
                <input
                  type="text"
                  value={newAdmin.telegramId || ''}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, telegramId: e.target.value }))}
                  placeholder="1234567890"
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 block mb-2">Username</label>
                <input
                  type="text"
                  value={newAdmin.username || ''}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="username"
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-400 block mb-2">First Name</label>
                  <input
                    type="text"
                    value={newAdmin.firstName || ''}
                    onChange={(e) => setNewAdmin(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="John"
                    className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm text-slate-400 block mb-2">Last Name</label>
                  <input
                    type="text"
                    value={newAdmin.lastName || ''}
                    onChange={(e) => setNewAdmin(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Doe"
                    className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 block mb-2">Role</label>
                <select
                  value={newAdmin.role || 'Administrator'}
                  onChange={(e) => setNewAdmin(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="Administrator">Administrator</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Support">Support</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-slate-400 block mb-2">Permissions</label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {availablePermissions.map((permission) => (
                    <label key={permission.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={newAdmin.permissions?.includes(permission.id) || false}
                        onChange={(e) => {
                          const permissions = newAdmin.permissions || [];
                          if (e.target.checked) {
                            setNewAdmin(prev => ({ 
                              ...prev, 
                              permissions: [...permissions, permission.id] 
                            }));
                          } else {
                            setNewAdmin(prev => ({ 
                              ...prev, 
                              permissions: permissions.filter(p => p !== permission.id) 
                            }));
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm text-white">
                        {permission.icon} {permission.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2 bg-slate-600 text-white rounded-lg font-medium hover:bg-slate-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddAdmin}
                  disabled={!newAdmin.telegramId || !newAdmin.username || !newAdmin.firstName || !newAdmin.lastName}
                  className="flex-1 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium active:scale-95 transition-all disabled:opacity-50"
                >
                  Add Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};