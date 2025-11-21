
import React, { useState } from 'react';
import { X, CreditCard, Check, Loader2, Wallet } from './Icons';
import { TranslationType } from '../translations';

import { User } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPurchase: (amount: number) => void;
  user: User | null;
  t: TranslationType;
}

type PaymentMethod = 'card' | 'stripe' | 'kakao';

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onPurchase, user, t }) => {
  const [loading, setLoading] = useState<number | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('stripe');

  if (!isOpen) return null;

  const handlePurchase = async (planId: number, credits: number) => {
    setLoading(planId);
    try {
      // 1. Check current user from prop
      if (!user) {
        alert(t.loginToContinue);
        setLoading(null);
        return;
      }

      // 2. Call Edge Function
      // NOTE: Replace these with your actual Stripe Price IDs from your Dashboard
      const priceId = planId === 1 ? 'price_1SVwq2KumBlw9L9XVzFIN1w7' : 'price_1SVwqgKumBlw9L9XJGu3qRsp';

      const { data, error } = await import('../services/supabaseClient').then(m => m.supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId,
          userId: user.id,
          redirectUrl: `${window.location.origin}?payment_success=true`
        }
      }));

      if (error) throw error;
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }

    } catch (e: any) {
      console.error(e);
      alert('Payment failed: ' + e.message);
      setLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl transform transition-all scale-100 border border-stone-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50 shrink-0">
          <div className="flex items-center gap-2 text-stone-800 font-bold">
            <CreditCard className="w-4 h-4 text-stone-600" />
            {t.paymentTitle}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-stone-200 transition-colors text-stone-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-stone-800 mb-2">{t.paymentTitle}</h2>
            <p className="text-stone-500">{t.paymentDesc}</p>
          </div>

          {/* Payment Methods */}
          <div className="mb-8">
            <label className="block text-xs font-bold text-stone-500 uppercase tracking-wider mb-3 text-center">
              {t.paymentMethod}
            </label>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setSelectedMethod('card')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${selectedMethod === 'card'
                  ? 'border-stone-900 bg-stone-900 text-white shadow-lg'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-400'
                  }`}
              >
                <CreditCard className="w-4 h-4" />
                {t.methodCard}
              </button>
              <button
                onClick={() => setSelectedMethod('stripe')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${selectedMethod === 'stripe'
                  ? 'border-[#635BFF] bg-[#635BFF] text-white shadow-lg'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-400'
                  }`}
              >
                <span className="font-serif italic">S</span>
                {t.methodStripe}
              </button>
              <button
                onClick={() => setSelectedMethod('kakao')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-bold transition-all ${selectedMethod === 'kakao'
                  ? 'border-[#FEE500] bg-[#FEE500] text-stone-900 shadow-lg'
                  : 'border-stone-200 bg-white text-stone-600 hover:border-stone-400'
                  }`}
              >
                <Wallet className="w-4 h-4" />
                {t.methodKakao}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Starter Plan */}
            <div className="border border-stone-200 rounded-2xl p-6 hover:border-stone-400 hover:shadow-md transition-all bg-white relative overflow-hidden group flex flex-col">
              <div className="absolute top-0 right-0 bg-stone-100 px-3 py-1 rounded-bl-xl text-xs font-bold text-stone-600">
                $5.00
              </div>
              <h3 className="text-lg font-bold text-stone-800 mb-2">{t.planStarter}</h3>
              <div className="text-3xl font-black text-stone-900 mb-4">
                50 <span className="text-sm font-normal text-stone-500">{t.credits}</span>
              </div>
              <ul className="space-y-2 text-sm text-stone-600 mb-6 flex-1">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600" /> 50 Image Translations</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600" /> 2K Resolution</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-600" /> Commercial Use</li>
              </ul>
              <button
                onClick={() => handlePurchase(1, 50)}
                disabled={loading !== null}
                className="w-full py-3 rounded-xl font-bold border-2 border-stone-900 text-stone-900 hover:bg-stone-50 transition-all flex items-center justify-center"
              >
                {loading === 1 ? <Loader2 className="w-5 h-5 animate-spin" /> : t.buyBtn}
              </button>
            </div>

            {/* Pro Plan */}
            <div className="border-2 border-stone-900 rounded-2xl p-6 shadow-xl shadow-stone-200 bg-stone-900 text-white relative overflow-hidden transform hover:-translate-y-1 transition-all flex flex-col">
              <div className="absolute top-0 right-0 bg-white px-3 py-1 rounded-bl-xl text-xs font-bold text-stone-900">
                $15.00
              </div>
              <h3 className="text-lg font-bold mb-2">{t.planPro}</h3>
              <div className="text-3xl font-black mb-4">
                200 <span className="text-sm font-normal text-stone-400">{t.credits}</span>
              </div>
              <ul className="space-y-2 text-sm text-stone-300 mb-6 flex-1">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-white" /> 200 Image Translations</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-white" /> Priority Processing</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-white" /> 24/7 Support</li>
              </ul>
              <button
                onClick={() => handlePurchase(2, 200)}
                disabled={loading !== null}
                className="w-full py-3 rounded-xl font-bold bg-white text-stone-900 hover:bg-stone-100 transition-all flex items-center justify-center"
              >
                {loading === 2 ? <Loader2 className="w-5 h-5 animate-spin" /> : t.buyBtn}
              </button>
            </div>
          </div>

          {loading && (
            <div className="mt-6 text-center animate-fade-in">
              <p className="text-sm font-bold text-stone-800">
                {selectedMethod === 'stripe' ? 'Stripe' : selectedMethod === 'kakao' ? 'KakaoPay' : 'Credit Card'} {t.processingPayment}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
