
import React from 'react';
import { User, LogOut, CreditCard } from './Icons';
import { User as UserType } from '../types';
import { TranslationType } from '../translations';

interface HeaderProps {
  user: UserType | null;
  onLogout: () => void;
  onOpenPayment: () => void;
  onOpenAuth: () => void;
  t: TranslationType;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, onOpenPayment, onOpenAuth, t }) => {
  return (
    <header className="absolute top-0 left-0 right-0 z-40 p-4 sm:p-6 flex justify-between items-start pointer-events-none">
      {/* Logo Area (Left Empty for now as centered title handles it, or can be added here) */}
      <div className="pointer-events-auto">
        {/* Placeholder if we want logo back */}
      </div>

      {/* User Actions (Right) */}
      <div className="pointer-events-auto flex items-center gap-3">
        {user ? (
          <div className="flex items-center gap-3 bg-white/90 backdrop-blur-sm border border-stone-200 p-1.5 pr-4 rounded-full shadow-sm">
            <div className="w-8 h-8 bg-stone-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-stone-600" />
            </div>
            <div className="flex flex-col mr-2">
              <span className="text-[10px] font-bold text-stone-500 leading-none mb-0.5">{t.myAccount}</span>
              <span className="text-xs font-bold text-stone-900 leading-none">{user.email?.split('@')[0]}</span>
            </div>

            <div className="h-6 w-px bg-stone-200 mx-1"></div>

            <button
              onClick={onOpenPayment}
              className="flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-stone-900 transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5" />
              {user.credits.toLocaleString()}
            </button>

            <div className="h-6 w-px bg-stone-200 mx-1"></div>

            <button
              onClick={onLogout}
              className="text-stone-400 hover:text-stone-600 transition-colors"
              title={t.logout}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm border border-stone-200 rounded-full shadow-sm text-xs font-bold text-stone-700 hover:bg-stone-50 transition-all"
          >
            <User className="w-3.5 h-3.5" />
            {t.loginBtn}
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
