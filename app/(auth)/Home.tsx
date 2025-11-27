import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';

const { width } = Dimensions.get('window');

const discountBanners = [
  { id: '1', image: 'https://i.ibb.co/1mKcD82/discount1.jpg', text: 'Flat 20% OFF on Babysitters!' },
  { id: '2', image: 'https://i.ibb.co/Fn0FbJ0/discount2.jpg', text: 'Get ₹100 off on your first booking!' },
  { id: '3', image: 'https://i.ibb.co/Wv37rPn/discount3.jpg', text: 'Special Wash Clothes Offer - 15% OFF' },
];

const categories = [
  { id: 'wash', name: 'Washing Clothes' },
  { id: 'baby', name: 'Babysitter' },
  { id: 'clean', name: 'Cleaning' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [activeBanner, setActiveBanner] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setUserEmail(user.email);
      else setUserEmail(null);
    });
    return () => unsubscribe();
  }, []);

  // Auto scroll banners
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBanner((prev) => {
        const nextIndex = (prev + 1) % discountBanners.length;
        scrollRef.current?.scrollTo({ x: nextIndex * width, animated: true });
        return nextIndex;
      });
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      Alert.alert('Logged out', 'You have been logged out.');
      setUserEmail(null);
    } catch (error) {
      Alert.alert('Logout error', (error as Error).message);
    }
  };

  return (
    <View style={styles.container}>
      {/* NavBar */}
      <View style={styles.navBar}>
        <Text style={styles.appTitle}>MaidMitra</Text>
        {userEmail ? (
          <TouchableOpacity onPress={handleLogout}>
            <Text style={styles.navButton}>Logout</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text style={styles.navButton}>Login</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.welcome}>
          Welcome{userEmail ? `, ${userEmail}` : ' to MaidMitra!'}
        </Text>

        {/* Discount Banner Carousel */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          ref={scrollRef}
          style={styles.bannerContainer}
          onMomentumScrollEnd={(event) => {
            const newIndex = Math.floor(event.nativeEvent.contentOffset.x / width);
            setActiveBanner(newIndex);
          }}
        >
          {discountBanners.map((banner) => (
            <View key={banner.id} style={styles.banner}>
              <Image source={{ uri: banner.image }} style={styles.bannerImage} />
              <View style={styles.bannerOverlay}>
                <Text style={styles.bannerText}>{banner.text}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <View style={styles.pagination}>
          {discountBanners.map((_, i) => (
            <View
              key={i}
              style={[
                styles.paginationDot,
                activeBanner === i ? styles.paginationDotActive : undefined,
              ]}
            />
          ))}
        </View>

        {/* Categories / Small Boxes (Clicking does nothing) */}
        <View style={styles.categoryContainer}>
          {categories.map((cat) => (
            <View key={cat.id} style={styles.categoryBox}>
              <Text style={styles.categoryText}>{cat.name}</Text>
            </View>
          ))}
        </View>

        {/* Maid Details & Booking Details cards */}
        <View style={styles.cardsContainer}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push('/services')}
            activeOpacity={0.8}
          >
            <Text style={styles.cardTitle}>Maid Details</Text>
            <Text style={styles.cardDesc}>View available maids and their profiles.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push('/bookings')}
            activeOpacity={0.8}
          >
            <Text style={styles.cardTitle}>Booking Details</Text>
            <Text style={styles.cardDesc}>Check your booking history and upcoming schedules.</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 40 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  appTitle: { fontSize: 26, fontWeight: 'bold', color: '#2E86C1' },
  navButton: { fontSize: 16, color: '#007AFF', fontWeight: 'bold' },
  scrollContainer: { padding: 20, flexGrow: 1 },
  welcome: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  bannerContainer: { height: 150, marginBottom: 10 },
  banner: { width, height: 150, borderRadius: 15, overflow: 'hidden', marginRight: 10 },
  bannerImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    backgroundColor: 'rgba(46, 134, 193, 0.7)',
    width: '100%',
    padding: 10,
  },
  bannerText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  pagination: { flexDirection: 'row', justifyContent: 'center', marginBottom: 15 },
  paginationDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ccc', marginHorizontal: 4 },
  paginationDotActive: { backgroundColor: '#2E86C1' },
  categoryContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  categoryBox: {
    backgroundColor: '#2E86C1',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  categoryText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  cardsContainer: { gap: 20 },
  card: {
    backgroundColor: '#E0F7FA',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 15,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 6 },
  cardDesc: { fontSize: 14, color: '#555' },
});
