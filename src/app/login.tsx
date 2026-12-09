import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Alert, Button, Text, TextInput, View } from 'react-native';
import { supabase, supabaseConfigError } from '../../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function signIn() {
    if (!supabase) return Alert.alert('Not configured', supabaseConfigError);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Sign in failed', error.message);
  }
  async function signUp() {
    if (!supabase) return Alert.alert('Not configured', supabaseConfigError);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) Alert.alert('Sign up failed', error.message);
  }

  async function signInWithGoogle() {
    if (!supabase) return Alert.alert('Not configured', supabaseConfigError);

    const redirectTo = Linking.createURL('/');
    console.log('Google redirectTo:', redirectTo); // must match a Redirect URL in Supabase

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data?.url) return Alert.alert('Google sign in failed', error?.message ?? 'No URL');

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') return; // user cancelled

    // Tokens come back in the URL fragment (implicit flow) or a ?code= (PKCE)
    const [base, fragment] = result.url.split('#');
    const params = new URLSearchParams(fragment ?? base.split('?')[1] ?? '');

    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const code = params.get('code');

    const { error: sessionError } = accessToken && refreshToken
      ? await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      : code
        ? await supabase.auth.exchangeCodeForSession(code)
        : { error: new Error('No tokens returned') };

    if (sessionError) Alert.alert('Google sign in failed', sessionError.message);
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: '700' }}>Sign in</Text>
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address"
        value={email} onChangeText={setEmail} style={{ borderWidth: 1, padding: 10 }} />
      <TextInput placeholder="Password" secureTextEntry
        value={password} onChangeText={setPassword} style={{ borderWidth: 1, padding: 10 }} />
      <Button title="Sign in" onPress={signIn} />
      <Button title="Create account" onPress={signUp} />
      <Button title="Continue with Google" onPress={signInWithGoogle} />
    </View>
  );
}