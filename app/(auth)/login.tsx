// LoginScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, StyleSheet, Alert } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const onLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      Alert.alert('Success', 'Logged in!');
      router.replace('/'); // go to home
    } catch (error: any) {
      Alert.alert('Login failed', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Email"
        placeholderTextColor="#999"
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#999"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.loginButton} onPress={onLogin}>
        <Text style={styles.loginButtonText}>Login</Text>
      </TouchableOpacity>

      <View style={styles.signupTextRow}>
        <Text>Don't have an account? </Text>
        <Link href="/signup" style={styles.signupLink}>Sign Up</Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: 'white' },
  title: { fontSize: 30, fontWeight: 'bold', marginBottom: 40, color: '#2E86C1', textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#999', borderRadius: 8, padding: 15, marginBottom: 20, fontSize: 16, color: 'black' },
  loginButton: { backgroundColor: '#2E86C1', padding: 15, borderRadius: 30, alignItems: 'center', marginBottom: 20 },
  loginButtonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  signupTextRow: { flexDirection: 'row', justifyContent: 'center' },
  signupLink: { color: '#2E86C1', fontWeight: 'bold' },
});
