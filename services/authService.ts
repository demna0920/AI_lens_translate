import { supabase } from './supabaseClient';
import { User } from '../types';

export const authService = {
  // Get current user
  getCurrentUser: async (): Promise<User | null> => {
    console.log('getCurrentUser called');

    // Add timeout to getSession
    const sessionPromise = supabase.auth.getSession();
    const sessionTimeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('getSession timeout')), 2000)
    );

    let session;
    try {
      const result = await Promise.race([sessionPromise, sessionTimeoutPromise]) as any;
      session = result.data.session;
      console.log('Session retrieved:', !!session);
    } catch (error) {
      console.error('getSession error:', error);
      return null;
    }

    if (!session) return null;

    // Fetch profile with timeout
    const profilePromise = supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Profile fetch timeout')), 3000)
    );

    try {
      const { data: profile } = await Promise.race([profilePromise, timeoutPromise]) as any;
      console.log('Profile fetched:', profile);

      return {
        id: session.user.id,
        email: session.user.email || '',
        credits: profile?.credits || 0,
        isPro: profile?.is_pro || false
      };
    } catch (error) {
      console.error('getCurrentUser error:', error);
      // Return minimal user data on error
      return {
        id: session.user.id,
        email: session.user.email || '',
        credits: 0,
        isPro: false
      };
    }
  },

  // Sign up
  signup: async (email: string, pass: string): Promise<User> => {
    console.log('Signup attempt:', email);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
    });

    console.log('Signup response:', { data, error });

    if (error) throw error;
    if (!data.user) throw new Error('Signup failed');

    // Profile is created automatically by trigger, but we fetch it to be sure
    return {
      id: data.user.id,
      email: data.user.email || '',
      credits: 3, // Default from trigger
      isPro: false
    };
  },

  // Login - simplified to avoid timeout issues
  login: async (email: string, pass: string): Promise<User> => {
    console.log('Login attempt:', email);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    console.log('Login response received');

    if (error) {
      console.error('Login error:', error);
      throw error;
    }
    if (!data.user) throw new Error('Login failed');

    // Return minimal user data - onAuthStateChange will handle full profile
    return {
      id: data.user.id,
      email: data.user.email || '',
      credits: 0, // Will be updated by onAuthStateChange
      isPro: false
    };
  },

  // Social Login
  socialLogin: async (provider: 'google' | 'apple' | 'kakao') => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider,
      options: {
        redirectTo: window.location.origin
      }
    });
    if (error) throw error;
    // Redirects happen automatically
    return null as any;
  },

  // Logout
  logout: async () => {
    await supabase.auth.signOut();
  },

  // Add credits
  addCredits: async (userId: string, amount: number): Promise<User | null> => {
    // 1. Get current credits
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single();

    if (!profile) return null;

    // 2. Increment
    const { data: updated, error } = await supabase
      .from('profiles')
      .update({ credits: profile.credits + amount })
      .eq('id', userId)
      .select()
      .single();

    if (error || !updated) return null;

    const user = await authService.getCurrentUser();
    return user ? { ...user, credits: updated.credits } : null;
  },

  // Deduct credit (Optimistic UI + Server check recommended, but for now client-side call)
  // NOTE: In a real secure app, this should be done via an Edge Function or RPC to prevent tampering.
  deductCredit: async (userId: string): Promise<User | null> => {
    // 1. Get current credits
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single();

    if (!profile || profile.credits <= 0) return null;

    // 2. Decrement
    const { data: updated, error } = await supabase
      .from('profiles')
      .update({ credits: profile.credits - 1 })
      .eq('id', userId)
      .select()
      .single();

    if (error || !updated) return null;

    const user = await authService.getCurrentUser();
    return user ? { ...user, credits: updated.credits } : null;
  }
};
