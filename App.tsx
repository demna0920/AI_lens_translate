
import React, { useState, useEffect } from 'react';
import { AppStatus, FileData, SupportedLanguage, UILanguage, User } from './types';
import { fileToBase64, formatBytes, getImageDimensions } from './utils/fileUtils';
import { translateImageInPlace } from './services/geminiService';
import { authService } from './services/authService';
import { supabase } from './services/supabaseClient';
import { LANGUAGE_OPTIONS, DEFAULT_DAILY_LIMIT, DEFAULT_RPM_LIMIT, FREE_TRIAL_LIMIT } from './constants';
import { TRANSLATIONS } from './translations';
import UploadArea from './components/UploadArea';
import ResultView from './components/ResultView';
import Header from './components/Header';
import AuthModal from './components/AuthModal';
import PaymentModal from './components/PaymentModal';
import { FileText, ImageIcon, ArrowRight, Loader2, X, AlertCircle, Languages, Lock, CreditCard } from './components/Icons';

const App: React.FC = () => {
  const [uiLang, setUiLang] = useState<UILanguage>('ko');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [fileData, setFileData] = useState<FileData | null>(null);
  const [targetLang, setTargetLang] = useState<SupportedLanguage>(SupportedLanguage.KOREAN);
  const [translationResult, setTranslationResult] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // User & Payment State
  const [user, setUser] = useState<User | null>(null);
  const [trialCount, setTrialCount] = useState(0);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Usage tracking state (Legacy limit tracking kept for RPM)
  const [rpmLimit] = useState(DEFAULT_RPM_LIMIT);

  const [isAuthChecking, setIsAuthChecking] = useState(true);

  const t = TRANSLATIONS[uiLang];

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // 1. Initial Session Check
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user && mounted) {
          const userProfile = await authService.getCurrentUser();
          setUser(userProfile);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        if (mounted) setIsAuthChecking(false);
      }
    };

    initializeAuth();

    // 2. Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        if (session?.user) {
          // Add timeout to prevent infinite waiting
          const userPromise = authService.getCurrentUser();
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Get user timeout')), 5000)
          );

          try {
            const userProfile = await Promise.race([userPromise, timeoutPromise]) as any;
            if (mounted) setUser(userProfile);
          } catch (err) {
            console.error('Failed to get user profile, fetching directly:', err);
            // On timeout, fetch profile directly from database
            try {
              const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .maybeSingle();

              if (mounted) {
                setUser({
                  id: session.user.id,
                  email: session.user.email || '',
                  credits: profile?.credits || 0,
                  isPro: profile?.is_pro || false
                });
              }
            } catch (dbErr) {
              console.error('Failed to fetch profile from DB:', dbErr);
              // Last resort: set to 0
              if (mounted) {
                setUser({
                  id: session.user.id,
                  email: session.user.email || '',
                  credits: 0,
                  isPro: false
                });
              }
            }
          }
        } else {
          if (mounted) setUser(null);
        }
      } catch (error) {
        console.error('Auth change error:', error);
      } finally {
        if (mounted) setIsAuthChecking(false);
      }
    });

    // Safety timeout to prevent infinite loading
    setTimeout(() => {
      if (mounted && isAuthChecking) {
        setIsAuthChecking(false);
      }
    }, 3000);

    // Check for payment success param
    if (window.location.search.includes('payment_success=true')) {
      window.history.replaceState({}, '', window.location.pathname);
      // Trigger credit refresh after a delay to allow webhook to process
      setTimeout(async () => {
        if (mounted) {
          const freshUser = await authService.getCurrentUser();
          if (freshUser) setUser(freshUser);
        }
      }, 2000);
    }

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (isAuthChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  const toggleLanguage = () => {
    setUiLang(prev => prev === 'ko' ? 'en' : 'ko');
  };

  const checkRpmLimit = (): boolean => {
    const now = Date.now();
    const timestampsStr = localStorage.getItem('banana_lens_request_timestamps');
    let timestamps: number[] = timestampsStr ? JSON.parse(timestampsStr) : [];

    timestamps = timestamps.filter(ts => now - ts < 60000);

    if (timestamps.length >= rpmLimit) {
      return false;
    }

    timestamps.push(now);
    localStorage.setItem('banana_lens_request_timestamps', JSON.stringify(timestamps));
    return true;
  };

  // Auth Actions via Service
  const handleLogin = async (email: string, pass: string) => {
    try {
      console.log('App handleLogin called');
      const loggedInUser = await authService.login(email, pass);
      console.log('Login successful, user:', loggedInUser);
      setUser(loggedInUser);
      console.log('User state updated, closing modal');
      setShowAuthModal(false);
      console.log('Modal closed');
    } catch (error) {
      console.error('Login error:', error);
      throw error; // Re-throw to let AuthModal handle it
    }
  };

  const handleSignup = async (email: string, pass: string) => {
    try {
      const newUser = await authService.signup(email, pass);
      setUser(newUser);
      setShowAuthModal(false);
    } catch (error) {
      console.error('Signup error:', error);
      throw error; // Re-throw to let AuthModal handle it
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple' | 'kakao') => {
    const socialUser = await authService.socialLogin(provider);
    setUser(socialUser);
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  const handlePurchase = async (credits: number) => {
    if (!user) return;

    const updatedUser = await authService.addCredits(user.id, credits);
    if (updatedUser) {
      setUser(updatedUser);
      setShowPaymentModal(false);
      setErrorMsg(null);
    }
  };

  const handleFileSelect = async (file: File) => {
    setStatus(AppStatus.PROCESSING_FILE);
    setErrorMsg(null);
    try {
      const base64 = await fileToBase64(file);
      const previewUrl = URL.createObjectURL(file);
      const { width, height } = await getImageDimensions(file);

      setFileData({
        file,
        base64,
        previewUrl,
        mimeType: file.type,
        width,
        height
      });
      setStatus(AppStatus.READY_TO_TRANSLATE);
    } catch (e) {
      console.error(e);
      setErrorMsg(t.errorReading);
      setStatus(AppStatus.IDLE);
    }
  };

  const handleTranslate = async () => {
    if (!fileData) return;

    // 1. Check RPM
    if (!checkRpmLimit()) {
      setErrorMsg(t.rpmLimitExceeded(rpmLimit));
      return;
    }

    // 2. Auth & Credit Check Logic
    if (!user) {
      // Not logged in -> Check Trial
      if (trialCount >= FREE_TRIAL_LIMIT) {
        setShowAuthModal(true);
        return;
      }
      // Trial available -> Proceed
    } else {
      // Logged in -> Check Credits
      if (user.credits <= 0) {
        setErrorMsg(t.insufficientCredits);
        setShowPaymentModal(true);
        return;
      }
    }

    setStatus(AppStatus.TRANSLATING);
    setErrorMsg(null);

    try {
      const result = await translateImageInPlace(
        fileData.base64,
        fileData.mimeType,
        targetLang,
        fileData.width,
        fileData.height
      );
      if (!result) {
        throw new Error(t.genError);
      }
      setTranslationResult(result);
      setStatus(AppStatus.COMPLETED);

      // Post-success Logic
      if (!user) {
        // Increment trial usage
        const newCount = trialCount + 1;
        setTrialCount(newCount);
        localStorage.setItem('banana_lens_trial_count', String(newCount));
      } else {
        // Deduct credit via Service
        const updatedUser = await authService.deductCredit(user.id);
        if (updatedUser) {
          setUser(updatedUser);
        }
      }

    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || t.unknownError);
      setStatus(AppStatus.READY_TO_TRANSLATE);
    }
  };

  const handleReset = () => {
    if (fileData?.previewUrl) {
      URL.revokeObjectURL(fileData.previewUrl);
    }
    setFileData(null);
    setTranslationResult('');
    setErrorMsg(null);
    setStatus(AppStatus.IDLE);
  };

  const removeFile = () => {
    handleReset();
  };

  const LanguageToggle = () => (
    <button
      onClick={toggleLanguage}
      className="absolute top-6 right-6 z-50 flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-stone-200 rounded-full shadow-sm text-xs font-bold text-stone-600 hover:bg-stone-50 transition-all"
      style={{ top: '5rem' }}
    >
      <Languages className="w-3.5 h-3.5" />
      {uiLang === 'ko' ? 'English' : '한국어'}
    </button>
  );

  // Determine Button State/Text
  let buttonText = t.startTranslation;
  let ButtonIcon = ArrowRight;
  let buttonDisabled = false;
  const remainingTrials = Math.max(0, FREE_TRIAL_LIMIT - trialCount);

  if (status === AppStatus.TRANSLATING) {
    buttonText = t.generating;
    ButtonIcon = Loader2;
    buttonDisabled = true;
  } else if (!user && trialCount < FREE_TRIAL_LIMIT) {
    buttonText = t.startFreeTrial(remainingTrials);
  } else if (!user && trialCount >= FREE_TRIAL_LIMIT) {
    buttonText = t.loginToContinue;
    ButtonIcon = Lock;
  } else if (user && user.credits <= 0) {
    buttonText = t.purchaseCredits;
    ButtonIcon = CreditCard;
  }

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans relative selection:bg-stone-200 selection:text-stone-900">

      <Header
        user={user}
        onLogout={handleLogout}
        onOpenPayment={() => setShowPaymentModal(true)}
        onOpenAuth={() => setShowAuthModal(true)}
        t={t}
      />

      <LanguageToggle />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center mt-12">

        {/* Free Trial Banner */}
        {!user && trialCount < FREE_TRIAL_LIMIT && status === AppStatus.IDLE && (
          <div className="max-w-md mx-auto mb-6 bg-stone-900 text-white text-xs font-bold py-2 px-4 rounded-full text-center shadow-lg shadow-stone-200 animate-bounce">
            {t.trialBanner(remainingTrials)}
          </div>
        )}

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">

          {/* Left Column: Input & Settings */}
          <div className={`col-span-1 lg:col-span-${status === AppStatus.COMPLETED ? '4' : '12'} transition-all duration-500 ease-in-out`}>

            <div className={`space-y-6 ${status === AppStatus.COMPLETED ? '' : 'max-w-2xl mx-auto'}`}>

              {/* Welcome Text */}
              {status === AppStatus.IDLE && (
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-extrabold text-stone-800 mb-3">
                    {t.titlePre} <span className="text-stone-900 underline decoration-4 decoration-stone-300/50">{t.titleHighlight}</span>
                  </h1>
                  <p className="text-stone-500">
                    {t.description}
                  </p>
                </div>
              )}

              {/* File Input Area */}
              {!fileData ? (
                <UploadArea
                  onFileSelect={handleFileSelect}
                  isProcessing={status === AppStatus.PROCESSING_FILE}
                  t={t}
                />
              ) : (
                /* File Preview Card */
                <div className="bg-white rounded-3xl border border-stone-200 p-4 shadow-sm relative group">
                  <button
                    onClick={removeFile}
                    disabled={status === AppStatus.TRANSLATING}
                    className="absolute -top-2 -right-2 w-8 h-8 bg-white border border-stone-200 rounded-full flex items-center justify-center shadow-sm text-stone-400 hover:text-red-500 hover:border-red-200 transition-all z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="flex items-start space-x-4">
                    <div className="w-20 h-20 bg-stone-100 rounded-2xl flex-shrink-0 overflow-hidden border border-stone-100 flex items-center justify-center">
                      <img src={fileData.previewUrl!} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 py-1">
                      <h4 className="font-bold text-stone-800 truncate">{fileData.file.name}</h4>
                      <p className="text-xs text-stone-500 mb-2">{formatBytes(fileData.file.size)}</p>
                      <div className="flex gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-stone-200 text-stone-800">
                          Image
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-stone-100 text-stone-600">
                          {t.readyToEdit}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Controls Area */}
              {fileData && status !== AppStatus.COMPLETED && (
                <div className="bg-white rounded-3xl border border-stone-200 p-6 shadow-sm space-y-6 animate-fade-in">
                  <div>
                    <label className="block text-sm font-semibold text-stone-700 mb-2">
                      {t.targetLanguage}
                    </label>
                    <div className="relative">
                      <select
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value as SupportedLanguage)}
                        disabled={status === AppStatus.TRANSLATING}
                        className="w-full appearance-none bg-stone-50 border border-stone-200 rounded-xl py-3 px-4 text-stone-800 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-transparent transition-shadow"
                      >
                        {LANGUAGE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.flag} {option.label}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleTranslate}
                    disabled={buttonDisabled}
                    className={`
                      w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-stone-200 transition-all duration-200 flex items-center justify-center gap-2
                      ${status === AppStatus.TRANSLATING
                        ? 'bg-stone-400 text-white cursor-not-allowed'
                        : 'bg-stone-900 text-white hover:bg-stone-800 hover:scale-[1.02]'
                      }
                    `}
                  >
                    {status === AppStatus.TRANSLATING ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <ButtonIcon className="w-5 h-5" />
                    )}
                    {buttonText}
                  </button>

                  {errorMsg && (
                    <div className="flex items-center gap-2 text-sm text-stone-600 bg-stone-100 p-3 rounded-lg border border-stone-200">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {errorMsg}
                    </div>
                  )}
                </div>
              )}

              {/* Info snippet */}
              {status === AppStatus.IDLE && (
                <div className="flex justify-center gap-6 pt-8">
                  <div className="flex flex-col items-center text-center gap-2">
                    <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center border border-stone-100">
                      <ImageIcon className="w-5 h-5 text-stone-900" />
                    </div>
                    <span className="text-xs text-stone-400 font-medium">{t.originalPreserved}</span>
                  </div>
                  <div className="flex flex-col items-center text-center gap-2">
                    <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center border border-stone-100">
                      <FileText className="w-5 h-5 text-stone-900" />
                    </div>
                    <span className="text-xs text-stone-400 font-medium">{t.naturalEditing}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Result Display */}
          {status === AppStatus.COMPLETED && (
            <div className="col-span-1 lg:col-span-8 animate-slide-up">
              <ResultView
                translatedResult={translationResult}
                onReset={handleReset}
                t={t}
              />
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-stone-400 text-sm mt-auto">
        <p>{t.footer(new Date().getFullYear())}</p>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={handleLogin}
        onSignup={handleSignup}
        onSocialLogin={handleSocialLogin}
        t={t}
      />
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onPurchase={handlePurchase}
        user={user}
        t={t}
      />
    </div>
  );
};

export default App;
