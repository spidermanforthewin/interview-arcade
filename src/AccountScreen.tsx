import { useState } from 'react';
import { Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { isSupabaseConfigured, mobileAuthRedirectUrl, signInWithGoogle, supabase } from './supabase';
import { openAdPrivacyOptions } from './AdPlacements';

type Props = {
  session: Session | null;
  initial?: boolean;
  onGuest: () => void;
  onAuthenticated: (session: Session) => Promise<void>;
  onSignOut: () => void;
  onClose?: () => void;
};

export function AccountScreen({ session, initial = false, onGuest, onAuthenticated, onSignOut, onClose }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const withLoading = async (action: () => Promise<void>) => {
    try { setLoading(true); await action(); } catch (error) { Alert.alert('Unable to continue', error instanceof Error ? error.message : 'Please try again.'); } finally { setLoading(false); }
  };

  const emailAuth = () => withLoading(async () => {
    if (!supabase) throw new Error('Cloud sync is not configured yet. Add your Supabase project values to .env.');
    if (!email.trim() || password.length < 6) throw new Error('Use a valid email and a password with at least 6 characters.');
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: mobileAuthRedirectUrl }
      });
      if (error) throw error;
      if (data.session) await onAuthenticated(data.session);
      else Alert.alert('Check your inbox', 'Confirm your email, then sign in to enable cloud sync.');
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    if (!data.session) throw new Error('No session was returned. Please verify your email and try again.');
    await onAuthenticated(data.session);
  });

  const googleAuth = () => withLoading(async () => { await onAuthenticated(await signInWithGoogle()); });
  const adPrivacy = () => withLoading(async () => {
    const shown = await openAdPrivacyOptions();
    if (!shown) Alert.alert('Ad privacy options are unavailable', 'There are no choices to update for this device or ads are not ready yet.');
  });

  if (session) return <SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.container}>
    {onClose && <Pressable onPress={onClose} style={styles.close}><Text style={styles.closeText}>Close</Text></Pressable>}
    <Text style={styles.eyebrow}>YOUR ACCOUNT</Text><Text style={styles.title}>Progress is syncing.</Text>
    <View style={styles.accountCard}><View style={styles.accountAvatar}><Text style={styles.accountAvatarText}>{(session.user.email?.[0] ?? 'U').toUpperCase()}</Text></View><View style={{ flex: 1 }}><Text style={styles.email}>{session.user.email ?? 'Signed-in learner'}</Text><Text style={styles.caption}>Your progress is saved to your account.</Text></View></View>
    <View style={styles.info}><Text style={styles.infoTitle}>What is backed up</Text><Text style={styles.infoText}>Answered questions, accuracy, sessions, streaks, resume point, and Career Studio notes.</Text></View>
    <Pressable disabled={loading} onPress={() => withLoading(async () => { await supabase?.auth.signOut(); onSignOut(); })} style={styles.secondary}><Text style={styles.secondaryText}>Sign out</Text></Pressable>
  </ScrollView></SafeAreaView>;

  return <SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
    {!initial && onClose && <Pressable onPress={onClose} style={styles.close}><Text style={styles.closeText}>Close</Text></Pressable>}
    <Text style={styles.eyebrow}>OPTIONAL ACCOUNT</Text><Text style={styles.title}>{initial ? 'Your prep, your way.' : 'Back up your progress.'}</Text><Text style={styles.subtitle}>Continue as a guest or sign in to keep your progress when you reinstall or change phones.</Text>
    {!isSupabaseConfigured && <View style={styles.warning}><Text style={styles.warningTitle}>Cloud sync setup is pending</Text><Text style={styles.warningText}>Guest mode works now. Add the Supabase environment values to activate account sign-in.</Text></View>}
    <Pressable disabled={loading || !isSupabaseConfigured} onPress={googleAuth} style={[styles.google, (!isSupabaseConfigured || loading) && styles.disabled]}><Text style={styles.googleIcon}>G</Text><Text style={styles.googleText}>Continue with Google</Text></Pressable>
    <View style={styles.divider}><View style={styles.line} /><Text style={styles.or}>OR</Text><View style={styles.line} /></View>
    <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="Email address" placeholderTextColor="#7D86A5" style={styles.input} />
    <TextInput value={password} onChangeText={setPassword} autoCapitalize="none" secureTextEntry placeholder="Password (6+ characters)" placeholderTextColor="#7D86A5" style={styles.input} />
    <Pressable disabled={loading || !isSupabaseConfigured} onPress={emailAuth} style={[styles.primary, (!isSupabaseConfigured || loading) && styles.disabled]}><Text style={styles.primaryText}>{loading ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}</Text></Pressable>
    <Pressable onPress={() => setIsSignUp(value => !value)} style={styles.link}><Text style={styles.linkText}>{isSignUp ? 'Already have an account? Sign in' : 'New here? Create an account'}</Text></Pressable>
    <Pressable disabled={loading} onPress={onGuest} style={styles.guest}><Text style={styles.guestText}>Continue as guest</Text></Pressable>
    <Text style={styles.privacy}>We only sync learning progress after you sign in. Guest progress stays on this device.</Text>
    <Pressable onPress={adPrivacy} disabled={loading} style={styles.adPrivacy}><Text style={styles.adPrivacyText}>Ad privacy options</Text></Pressable>
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B1020' }, container: { padding: 24, paddingTop: 44, paddingBottom: 42 }, close: { alignSelf: 'flex-end', paddingVertical: 7, paddingHorizontal: 4, marginBottom: 26 }, closeText: { color: '#C0BAFF', fontWeight: '800', fontSize: 13 }, eyebrow: { color: '#9B91F4', fontSize: 11, fontWeight: '900', letterSpacing: 1.3 }, title: { color: '#F7F7FB', fontWeight: '900', fontSize: 31, letterSpacing: -.7, marginTop: 7 }, subtitle: { color: '#A6AEC3', fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 27 }, warning: { backgroundColor: '#352D21', borderColor: '#675333', borderWidth: 1, borderRadius: 14, padding: 13, marginBottom: 17 }, warningTitle: { color: '#F7D89A', fontWeight: '800', fontSize: 12, marginBottom: 4 }, warningText: { color: '#D2C6A9', lineHeight: 18, fontSize: 12 }, google: { height: 52, backgroundColor: '#F5F4FC', borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }, googleIcon: { color: '#4385F5', fontWeight: '900', fontSize: 17 }, googleText: { color: '#26233D', fontWeight: '800', fontSize: 14 }, divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 22 }, line: { height: 1, flex: 1, backgroundColor: '#2A314D' }, or: { color: '#7E87A2', fontSize: 11, fontWeight: '800' }, input: { height: 52, borderRadius: 14, paddingHorizontal: 15, color: '#F2F3F8', backgroundColor: '#141A2D', borderColor: '#2E3654', borderWidth: 1, marginBottom: 10, fontSize: 14 }, primary: { height: 52, borderRadius: 15, backgroundColor: '#7566F0', alignItems: 'center', justifyContent: 'center', marginTop: 5 }, primaryText: { color: 'white', fontSize: 15, fontWeight: '900' }, disabled: { opacity: .45 }, link: { alignItems: 'center', paddingVertical: 15 }, linkText: { color: '#B9B2FF', fontSize: 12, fontWeight: '700' }, guest: { borderRadius: 15, borderWidth: 1, borderColor: '#3A4262', height: 51, justifyContent: 'center', alignItems: 'center', marginTop: 4 }, guestText: { color: '#CCD1DF', fontWeight: '800', fontSize: 14 }, privacy: { color: '#6E7793', fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 18, paddingHorizontal: 18 }, adPrivacy: { alignSelf: 'center', paddingVertical: 10, marginTop: 1 }, adPrivacyText: { color: '#858EAC', fontSize: 11, fontWeight: '700', textDecorationLine: 'underline' }, accountCard: { borderRadius: 18, padding: 16, marginTop: 29, backgroundColor: '#171C31', borderWidth: 1, borderColor: '#313958', flexDirection: 'row', alignItems: 'center', gap: 13 }, accountAvatar: { width: 43, height: 43, borderRadius: 22, backgroundColor: '#7464EE', alignItems: 'center', justifyContent: 'center' }, accountAvatarText: { color: 'white', fontSize: 18, fontWeight: '900' }, email: { color: '#F2F3F8', fontWeight: '800', fontSize: 14, marginBottom: 3 }, caption: { color: '#98A1B9', fontSize: 12 }, info: { backgroundColor: '#13182A', borderRadius: 16, padding: 16, marginTop: 14, borderWidth: 1, borderColor: '#282F4B' }, infoTitle: { color: '#E9EAF3', fontWeight: '800', marginBottom: 6 }, infoText: { color: '#9FA7BD', fontSize: 13, lineHeight: 19 }, secondary: { borderRadius: 15, borderWidth: 1, borderColor: '#644051', height: 51, justifyContent: 'center', alignItems: 'center', marginTop: 24 }, secondaryText: { color: '#FFADBF', fontWeight: '800', fontSize: 14 }
});
