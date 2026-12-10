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
  if (!supabase) {
    return Alert.alert('Not configured', supabaseConfigError);
  }

  try {
    // Generate an explicit mobile callback URL
    const redirectTo = Linking.createURL('auth/callback', {
      scheme: 'restaurantapp',
    });

    console.log('Google redirect URL:', redirectTo);

    const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo,
    skipBrowserRedirect: true,
  },
});

console.log('Supabase OAuth response:', { data, error });

if (error) {
  console.error('OAuth Error:', error.message);
  Alert.alert('Google OAuth Error', error.message);
  return;
}

if (!data?.url) {
  console.error('Google OAuth URL is missing!');
  Alert.alert('Error', 'Supabase did not return an OAuth URL.');
  return;
}

console.log('Google OAuth URL:', data.url);

    if (error) throw error;

    if (!data?.url) {
      throw new Error('Google authentication URL was not returned.');
    }

    // Open Google's authentication page
    const result = await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectTo
    );

    if (result.type !== 'success') {
      console.log('Google authentication cancelled:', result.type);
      return;
    }

    console.log('Google callback URL:', result.url);

    // Read both query parameters and URL fragment
    const callbackUrl = new URL(result.url);

    const code = callbackUrl.searchParams.get('code');
    const accessToken = callbackUrl.searchParams.get('access_token');
    const refreshToken = callbackUrl.searchParams.get('refresh_token');

    // Complete Supabase authentication
    let sessionError;

    if (code) {
      const response = await supabase.auth.exchangeCodeForSession(code);
      sessionError = response.error;
    } else if (accessToken && refreshToken) {
      const response = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      sessionError = response.error;
    } else {
      throw new Error('No authorization code or tokens returned.');
    }

    if (sessionError) throw sessionError;

    console.log('Google sign-in completed successfully!');
  } catch (error: any) {
    console.error('Google sign-in error:', error);

    Alert.alert(
      'Google sign-in failed',
      error.message || 'Something went wrong.'
    );
  }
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