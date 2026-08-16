import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import 'react-native-url-polyfill/auto';

WebBrowser.maybeCompleteAuthSession();

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(
  url && publishableKey && !url.includes('your-project') && !publishableKey.includes('your_supabase')
);

export const mobileAuthRedirectUrl = Linking.createURL('auth/callback');

export const supabase = isSupabaseConfigured
  ? createClient(url!, publishableKey!, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
      }
    })
  : null;

/**
 * Supabase returns an OAuth authorization code for Google, but email
 * confirmation redirects to the app with a session in the URL fragment.
 * Native apps must explicitly consume that deep link because there is no
 * browser location for supabase-js to inspect.
 */
export async function completeAuthCallback(urlFromLink: string): Promise<Session | null> {
  if (!supabase) return null;

  const query = urlFromLink.includes('?') ? urlFromLink.split('?')[1].split('#')[0] : '';
  const fragment = urlFromLink.includes('#') ? urlFromLink.split('#')[1] : '';
  const params = new URLSearchParams(fragment || query);
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');

  if (access_token && refresh_token) {
    const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
    if (error) throw error;
    return data.session;
  }

  const code = params.get('code');
  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(urlFromLink);
    if (error) throw error;
    return data.session;
  }

  return null;
}

export async function signInWithGoogle(): Promise<Session> {
  if (!supabase) throw new Error('Cloud sync is not configured yet. Add your Supabase environment values first.');
  const redirectTo = mobileAuthRedirectUrl;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true }
  });
  if (error) throw error;
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') throw new Error('Google sign-in was cancelled.');
  const { data: sessionData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(result.url);
  if (exchangeError) throw exchangeError;
  if (!sessionData.session) throw new Error('Google sign-in did not return a session.');
  return sessionData.session;
}
