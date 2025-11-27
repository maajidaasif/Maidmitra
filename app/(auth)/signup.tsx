// SignupScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, StyleSheet, Alert } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'user' | 'maid' | null>(null);
  const router = useRouter();

  const onSignup = async () => {
    if (!name || !phone || !email || !password || !confirmPassword || !role) {
      Alert.alert('Error', 'Please fill all fields and select your role');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // update Firebase Auth displayName
      await updateProfile(user, { displayName: name });

      // Save user details in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        name,
        phone,
        email,
        role,
        createdAt: new Date().toISOString(),
      });

      // If role is maid, create initial maid profile
      if (role === 'maid') {
        await setDoc(doc(db, 'maids', user.uid), {
          name,
          phone,
          email,
          image: "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
          createdAt: new Date().toISOString(),
        });
      }

      Alert.alert('Success', 'Account created!');
      router.replace('/login');
    } catch (error: any) {
      Alert.alert('Signup Error', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>

      <TextInput
        placeholder="Full Name"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        placeholder="Phone Number"
        style={styles.input}
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      {/* Role Selection */}
      <Text style={styles.roleLabel}>Select your role:</Text>
      <View style={styles.roleContainer}>
        <TouchableOpacity
          style={[styles.roleButton, role === 'user' && styles.roleButtonActive]}
          onPress={() => setRole('user')}
        >
          <Text style={[styles.roleButtonText, role === 'user' && styles.roleButtonTextActive]}>
            I am a User
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.roleButton, role === 'maid' && styles.roleButtonActive]}
          onPress={() => setRole('maid')}
        >
          <Text style={[styles.roleButtonText, role === 'maid' && styles.roleButtonTextActive]}>
            I am a Maid
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        placeholder="Email"
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        placeholder="Confirm Password"
        style={styles.input}
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <TouchableOpacity style={styles.signupButton} onPress={onSignup}>
        <Text style={styles.signupButtonText}>Sign Up</Text>
      </TouchableOpacity>

      <View style={styles.loginTextRow}>
        <Text>Already have an account? </Text>
        <Link href="/login" style={styles.loginLink}>Login</Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    justifyContent: 'center', 
    backgroundColor: 'white' 
  },
  title: { 
    fontSize: 30, 
    fontWeight: 'bold', 
    marginBottom: 40, 
    color: '#2E86C1', 
    textAlign: 'center' 
  },
  input: { 
    borderWidth: 1, 
    borderColor: '#999', 
    borderRadius: 8, 
    padding: 15, 
    marginBottom: 20, 
    fontSize: 16, 
    color: 'black' 
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  roleButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2E86C1',
    marginHorizontal: 5,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  roleButtonActive: {
    backgroundColor: '#2E86C1',
    borderColor: '#2E86C1',
  },
  roleButtonText: {
    color: '#2E86C1',
    fontSize: 16,
    fontWeight: '600',
  },
  roleButtonTextActive: {
    color: 'white',
  },
  signupButton: { 
    backgroundColor: '#2E86C1', 
    padding: 15, 
    borderRadius: 30, 
    alignItems: 'center', 
    marginBottom: 20 
  },
  signupButtonText: { 
    color: 'white', 
    fontSize: 18, 
    fontWeight: '600' 
  },
  loginTextRow: { 
    flexDirection: 'row', 
    justifyContent: 'center' 
  },
  loginLink: { 
    color: '#2E86C1', 
    fontWeight: 'bold' 
  },
});
