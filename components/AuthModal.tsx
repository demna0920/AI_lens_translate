
import React, { useState, useEffect } from 'react';
import { X, User, Lock, Loader2, Google, Apple, MessageCircle, Check } from './Icons';
import { TranslationType } from '../translations';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (email: string, password: string) => Promise<void>;
  onSocialLogin: (provider: 'google' | 'apple' | 'kakao') => Promise<void>;
  t: TranslationType;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin, onSignup, onSocialLogin, t }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode('login');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && password !== confirmPassword) {
      setError(t.errorPwMismatch);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await onLogin(email, password);
      } else {
        await onSignup(email, password);
      }
      // Success is handled by parent closing modal
    } catch (err: any) {
      console.error(err);
      if (err.message === 'exists') setError(t.errorExists);
      else if (err.message === 'not_found') setError(t.errorNotFound);
      else if (err.message === 'invalid_password') setError(t.errorInvalidPw);
      else setError(err.message || t.authUnknownError);
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = async (provider: 'google' | 'apple' | 'kakao') => {
    setError(null);
    setLoading(true);
    try {
      await onSocialLogin(provider);
    } catch (err) {
      setError(t.unknownError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl transform transition-all scale-100 border border-stone-200">

        {/* Tabs */}
        <div className="flex border-b border-stone-100">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${mode === 'login'
                ? 'text-stone-900 border-b-2 border-stone-900'
                : 'text-stone-400 hover:text-stone-600'
              }`}
          >
            {t.loginTitle}
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`flex-1 py-4 text-sm font-bold transition-colors ${mode === 'signup'
                ? 'text-stone-900 border-b-2 border-stone-900'
                : 'text-stone-400 hover:text-stone-600'
              }`}
          >
            {t.signupTitle}
          </button>
        </div>

        <div className="p-8 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full hover:bg-stone-100 text-stone-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-xl font-bold text-stone-800 mb-2 text-center">
            {mode === 'login' ? t.loginTitle : t.signupTitle}
          </h2>
          <p className="text-center text-stone-500 text-sm mb-8">
            {t.loginDesc}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 ml-1">
                {t.emailLabel}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 px-4 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 ml-1">
                {t.passwordLabel}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 px-4 text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 transition-all"
                required
              />
            </div>

            {mode === 'signup' && (
              <div className="animate-fade-in-up">
                <label className="block text-xs font-bold text-stone-700 mb-1.5 ml-1">
                  {t.confirmPasswordLabel}
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full bg-stone-50 border rounded-xl py-3 px-4 text-stone-900 text-sm focus:outline-none focus:ring-2 transition-all ${confirmPassword && password !== confirmPassword
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-stone-200 focus:ring-stone-900'
                    }`}
                  required
                />
              </div>
            )}

            {error && (
              <div className="text-red-500 text-xs font-bold text-center bg-red-50 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-stone-900 text-white rounded-xl font-bold shadow-lg shadow-stone-200 hover:bg-stone-800 transition-all flex items-center justify-center mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  {t.authLoading}
                </>
              ) : (
                mode === 'login' ? t.loginBtn : t.signupBtn
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-2 bg-white text-stone-400 font-medium">{t.orSocial}</span>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => handleSocial('google')}
              type="button"
              className="w-12 h-12 rounded-full border border-stone-200 flex items-center justify-center hover:bg-stone-50 hover:border-stone-300 transition-all"
            >
              <Google className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleSocial('apple')}
              type="button"
              className="w-12 h-12 rounded-full border border-stone-200 flex items-center justify-center hover:bg-stone-50 hover:border-stone-300 transition-all text-black"
            >
              <Apple className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleSocial('kakao')}
              type="button"
              className="w-12 h-12 rounded-full bg-[#FEE500] border border-[#FEE500] flex items-center justify-center hover:brightness-95 transition-all text-[#3C1E1E]"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
            </button>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-xs text-stone-400 hover:text-stone-600 underline"
            >
              {mode === 'login' ? t.noAccount : t.hasAccount}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
