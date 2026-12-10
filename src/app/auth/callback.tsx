import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function AuthCallback() {
  const { session } = useAuth();

  useEffect(() => {
    if (session) {
      router.replace('/');
      return;
    }
    // Give up and return to login if no session arrives
    const timer = setTimeout(() => router.replace('/login'), 8000);
    return () => clearTimeout(timer);
  }, [session]);

  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}