import React from 'react';
import { Home, Pickaxe, DollarSign, Target, Users, Settings } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'mine', icon: Pickaxe, label: 'Mine' },
    { id: 'earn', icon: DollarSign, label: 'Earn' },
    { id: 'predict', icon: Target, label: 'Predict' },
    { id: 'friends', icon: Users, label: 'Friends' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30">
      <div className="max-w-md mx-auto bg-slate-900/95 backdrop-blur-xl border-t border-orange-500/30">
        <div className="grid grid-cols-6 gap-1 p-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-xs font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};