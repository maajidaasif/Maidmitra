import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

const NavBar = () => {
  const router = useRouter();

  return (
    <View style={styles.navWrapper}>
      <View style={styles.navBar}>
        <Text style={styles.brand}>MaidMitra</Text>
        <TouchableOpacity onPress={() => router.push('/login')}>
          <Text style={styles.login}>Login</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.tagline}>Your trusted partner for household help</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  navWrapper: {
    backgroundColor: '#2E86C1',  // Blue background
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: '#1B4F72',
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',          // White text for visibility
  },
  login: {
    fontSize: 16,
    color: 'white',          // White text for visibility
    fontWeight: '600',
  },
  tagline: {
    fontSize: 14,
    color: '#D6EAF8',        // Light blue tagline text
    marginTop: 4,
  },
});

export default NavBar;
