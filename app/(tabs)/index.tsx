// HomeScreen.tsx
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { auth, db } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const { width } = Dimensions.get('window');

const discountBanners = [
  { id: '1', text: 'Flat 20% OFF on Babysitters!' },
  { id: '2', text: 'Get ₹100 off on your first booking!' },
  { id: '3', text: 'Special Wash Clothes Offer - 15% OFF' },
];

const workTypes = [
  { id: 'cleaning', name: 'Cleaning: Sweeping, mopping, dusting, vacuuming' },
  { id: 'kitchen', name: 'Kitchen work: Washing dishes, cleaning kitchen counters, cooking (if required)' },
  { id: 'laundry', name: 'Laundry: Washing, drying, and ironing clothes' },
  { id: 'bed', name: 'Bed & Linen: Changing bed sheets, pillow covers, and maintaining bedroom cleanliness' },
  { id: 'bathroom', name: 'Bathroom cleaning: Cleaning toilets, sinks, showers' },
  { id: 'grocery', name: 'Grocery & errands: Some maids help with shopping or household errands' },
  { id: 'childcare', name: 'BabySitting: Feeding, bathing, and taking care of children' },
  { id: 'petcare', name: 'Pet care: Feeding and taking care of pets' },
];

interface UserData {
  name: string;
  email: string;
  role: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [activeBanner, setActiveBanner] = useState(0);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Corrected user data fetching
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserEmail(user.email || null);

        // Async function inside effect
        const fetchUserData = async () => {
          try {
            const userDocRef = doc(db, 'users', user.uid);
            const docSnap = await getDoc(userDocRef);

            if (docSnap.exists()) {
              const data = docSnap.data();
              setUserData({
                name: data?.name || user.displayName || 'No Name',
                email: user.email || data?.email || 'No Email',
                role: data?.role || 'No Role',
              });
            } else {
              // Fallback if no Firestore document
              setUserData({
                name: user.displayName || 'No Name',
                email: user.email || 'No Email',
                role: 'No Role',
              });
            }
          } catch (error) {
            console.error('Error fetching user data:', error);
          }
        };

        fetchUserData();
      } else {
        setUserEmail(null);
        setUserData(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBanner(prev => {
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
      setUserEmail(null);
      setUserData(null);
      setSidebarVisible(false);
      alert('Logged out successfully!');
    } catch (error) {
      alert((error as Error).message);
    }
  };

  return (
    <View style={styles.container}>
      {/* NavBar */}
      <View style={styles.navBar}>
        <View style={styles.leftNav}>
          <TouchableOpacity onPress={() => setSidebarVisible(true)}>
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>
          <Text style={styles.appTitle}>MaidMitra</Text>
        </View>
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

      {/* Sidebar Modal */}
      <Modal visible={sidebarVisible} animationType="slide" transparent>
        <TouchableWithoutFeedback onPress={() => setSidebarVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.sidebar}>
                {/* Profile Image */}
                <View style={styles.profileContainer}>
                  <Image
                    source={{ uri: 'https://i.pravatar.cc/150?img=3' }}
                    style={styles.profileImage}
                  />
                  <Text style={styles.sidebarTitle}>{userData?.name || 'Guest'}</Text>
                </View>

                {/* User Details */}
                {userData ? (
                  <>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Name:</Text>
                      <Text style={styles.detailValue}>{userData.name}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Email:</Text>
                      <Text style={styles.detailValue}>{userData.email}</Text>
                    </View>
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Role:</Text>
                      <Text style={styles.detailValue}>{userData.role}</Text>
                    </View>
                  </>
                ) : (
                  <Text style={styles.sidebarText}>Please log in to view your details</Text>
                )}

                {userEmail && (
                  <TouchableOpacity style={styles.sidebarButton} onPress={handleLogout}>
                    <Text style={styles.sidebarButtonText}>Logout</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.welcome}>
          Welcome{userEmail ? `, ${userEmail}` : ' to MaidMitra!'}
        </Text>

        {/* Discount Banners */}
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
              <Text style={styles.bannerText}>{banner.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.pagination}>
          {discountBanners.map((_, i) => (
            <View
              key={i}
              style={[styles.paginationDot, activeBanner === i ? styles.paginationDotActive : undefined]}
            />
          ))}
        </View>

        {/* Work Types */}
        <Text style={styles.sectionTitle}>Our Works</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.workContainer}>
          {workTypes.map(work => (
            <View key={work.id} style={styles.workBox}>
              <Text style={styles.workText}>{work.name}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Navigation Cards */}
        <View style={styles.cardsContainer}>
          <TouchableOpacity style={styles.card} onPress={() => router.push('/services')} activeOpacity={0.8}>
            <Text style={styles.cardTitle}>Maid Details</Text>
            <Text style={styles.cardDesc}>View available maids and their profiles.</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={() => router.push('/bookings')} activeOpacity={0.8}>
            <Text style={styles.cardTitle}>Booking Details</Text>
            <Text style={styles.cardDesc}>Check your booking history and upcoming schedules.</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// Styles remain the same as your existing code
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f6fa', paddingTop: 40 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 10,
  },
  leftNav: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  menuIcon: { fontSize: 26, fontWeight: 'bold', color: '#1ABC9C' },
  appTitle: { fontSize: 26, fontWeight: 'bold', color: '#1ABC9C' },
  navButton: { fontSize: 16, color: '#1ABC9C', fontWeight: 'bold' },
  scrollContainer: { padding: 20, flexGrow: 1 },
  welcome: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333333' },
  bannerContainer: { height: 140, marginBottom: 10 },
  banner: { width: width - 40, height: 140, borderRadius: 15, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1ABC9C', marginRight: 15 },
  bannerText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16, textAlign: 'center', paddingHorizontal: 10 },
  pagination: { flexDirection: 'row', justifyContent: 'center', marginVertical: 10 },
  paginationDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ccc', marginHorizontal: 4 },
  paginationDotActive: { backgroundColor: '#1ABC9C' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, color: '#1ABC9C' },
  workContainer: { flexDirection: 'row', marginBottom: 25 },
    workBox: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    width: 250, // enough for long descriptions
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 4,
  },
  workText: {
    color: '#1ABC9C',
    fontWeight: '600',
    textAlign: 'center',
  },
  cardsContainer: {
    gap: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    color: '#1ABC9C',
  },
  cardDesc: {
    fontSize: 14,
    color: '#666666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
  },
  sidebar: {
    width: '70%',
    backgroundColor: '#FFFFFF',
    padding: 20,
    height: '100%',
  },
  profileContainer: { 
    alignItems: 'center', 
    marginBottom: 25 
  },
  profileImage: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    marginBottom: 10 
  },
  sidebarTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginBottom: 20, 
    color: '#333333' 
  },
  sidebarText: { 
    fontSize: 16, 
    marginBottom: 8, 
    color: '#333333' 
  },
  sidebarButton: { 
    marginTop: 20, 
    backgroundColor: '#E67E22', 
    padding: 12, 
    borderRadius: 8 
  },
  sidebarButtonText: { 
    color: '#FFFFFF', 
    textAlign: 'center', 
    fontWeight: 'bold' 
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666666',
    width: 70,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 16,
    color: '#333333',
    flex: 1,
    marginLeft: 10,
  },
});
