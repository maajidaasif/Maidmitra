import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { db, auth } from '../../firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function BookingDetails() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const defaultImage =
    'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940';

  useEffect(() => {
    const fetchBookings = async () => {
      if (!auth.currentUser) return;

      const q = query(collection(db, 'bookings'), where('userId', '==', auth.currentUser.uid));

      try {
        const snapshot = await getDocs(q);
        const bookingsList = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            image: data.image || defaultImage,
          };
        });
        setBookings(bookingsList);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1ABC9C" />
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.noBookingsText}>No bookings found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Bookings</Text>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image || defaultImage }} style={styles.maidImage} />
            <Text style={styles.name}>{item.maidName}</Text>
            <Text style={styles.infoText}>Work: {item.work}</Text>
            <Text style={styles.infoText}>Experience: {item.experience}</Text>
            {/* ✅ Rating removed */}
            <Text style={styles.infoText}>Location: {item.location}</Text>
            <Text style={styles.infoText}>Date: {item.date}</Text>
            <Text style={styles.infoText}>Time: {item.time}</Text>
            <Text style={styles.infoText}>Amount: ₹{item.amount || 500}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#F5F5F5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, textAlign: 'center', color: '#1ABC9C' },
  noBookingsText: { fontSize: 18, color: '#666666' },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
    alignItems: 'center',
  },
  maidImage: { width: 120, height: 120, borderRadius: 60, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 6, color: '#1ABC9C' },
  infoText: { fontSize: 16, color: '#666666', marginBottom: 4 },
});
