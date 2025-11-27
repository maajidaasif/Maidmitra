import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
  Image,
  ScrollView,
  Modal,
} from "react-native";
import { db, auth } from "../../firebaseConfig";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
} from "firebase/firestore";

export default function Services() {
  const [maids, setMaids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedMaid, setSelectedMaid] = useState<any>(null);
  const [bookingModalVisible, setBookingModalVisible] = useState(false);

  // Reviews
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);

  // Array of default images
  const defaultImages = [
    "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/1181691/pexels-photo-1181691.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  ];

  // Function to get random default image
  const getRandomImage = () => {
    const index = Math.floor(Math.random() * defaultImages.length);
    return defaultImages[index];
  };

  // Cache random images for consistency
  const imageCache = new Map();

  // Get or create cached random image for a maid
  const getCachedRandomImage = (maidId: string) => {
    if (!imageCache.has(maidId)) {
      imageCache.set(maidId, getRandomImage());
    }
    return imageCache.get(maidId);
  };

  // Fetch maids
  useEffect(() => {
    const fetchMaids = async () => {
      try {
        const snapshot = await getDocs(collection(db, "maids"));
        const maidsList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          // Use cached random image if no image exists
          image: doc.data().image || getCachedRandomImage(doc.id),
        }));
        setMaids(maidsList);
      } catch (error) {
        console.error("Error fetching maids:", error);
        Alert.alert("Error", "Could not load maids");
      } finally {
        setLoading(false);
      }
    };
    fetchMaids();
  }, []);

  // Fetch reviews for a maid
  const fetchReviews = async (maidId: string) => {
    try {
      const q = query(
        collection(db, "reviews"),
        where("maidId", "==", maidId),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const reviewsList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReviews(reviewsList);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  // Booking
  const handleBooking = async (maid: any) => {
    if (!auth.currentUser) {
      Alert.alert("Login Required", "Please log in to book a maid.");
      return;
    }
    if (!selectedDate || !selectedTime) {
      Alert.alert("Input Required", "Please select Date and Time.");
      return;
    }
    try {
      const amount = 500;
      await addDoc(collection(db, "bookings"), {
        maidId: maid.id,
        maidName: maid.name,
        phone: maid.phone,
        work: maid.work,
        experience: maid.experience,
        location: maid.location || "Unknown",
        date: selectedDate,
        time: selectedTime,
        amount,
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        image: maid.image, // Already set to random if missing
      });
      Alert.alert("Success", `You booked ${maid.name} successfully!`);
      setBookingModalVisible(false);
      setSelectedDate("");
      setSelectedTime("");
    } catch (error) {
      console.error("Error booking maid:", error);
      Alert.alert("Error", "Could not complete booking.");
    }
  };

  // Maid Card
  const renderMaidCard = (maid: any) => (
    <View style={styles.card}>
      <Image 
        source={{ uri: maid.image }} 
        style={[styles.maidImage, { backgroundColor: '#f0f0f0' }]}
        onError={(e) => console.warn(`Error loading image for ${maid.name}:`, e.nativeEvent.error)}
      />
      <Text style={styles.name}>{maid.name}</Text>
      <Text style={styles.infoText}>📞 {maid.phone}</Text>
      <Text style={styles.infoText}>Work: {maid.work}</Text>
      <Text style={styles.infoText}>Experience: {maid.experience}</Text>
      <Text style={styles.infoText}>Location: {maid.location}</Text>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            setSelectedMaid(maid);
            setBookingModalVisible(true);
          }}
        >
          <Text style={styles.buttonText}>Book Now</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#3498db" }]}
          onPress={() => {
            setSelectedMaid(maid);
            fetchReviews(maid.id);
            setReviewModalVisible(true);
          }}
        >
          <Text style={styles.buttonText}>Reviews</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1ABC9C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Maids</Text>
      <FlatList
        data={maids}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => renderMaidCard(item)}
      />

      {/* Booking Modal */}
      {selectedMaid && (
        <Modal visible={bookingModalVisible} animationType="slide" transparent>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <ScrollView>
                <Text style={styles.modalName}>{selectedMaid.name}</Text>
                <TextInput
                  placeholder="Select Date (DD/MM/YYYY)"
                  style={styles.input}
                  value={selectedDate}
                  onChangeText={setSelectedDate}
                />
                <TextInput
                  placeholder="Select Time (10:00 AM)"
                  style={styles.input}
                  value={selectedTime}
                  onChangeText={setSelectedTime}
                />
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => handleBooking(selectedMaid)}
                >
                  <Text style={styles.buttonText}>Confirm Booking (₹500)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, { backgroundColor: "#ccc" }]}
                  onPress={() => setBookingModalVisible(false)}
                >
                  <Text style={{ textAlign: "center", color: "#333" }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}

      {/* Review Modal */}
      {selectedMaid && (
        <Modal visible={reviewModalVisible} animationType="slide" transparent>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalName}>
                Reviews for {selectedMaid.name}
              </Text>

              <FlatList
                data={reviews}
                keyExtractor={(item) => item.id}
                renderItem={({ item: rev }) => (
                  <View style={styles.reviewCard}>
                    <Text style={styles.comment}>“{rev.comment}”</Text>
                    <Text style={styles.rating}>⭐ {rev.rating}</Text>
                  </View>
                )}
                ListEmptyComponent={
                  <Text style={styles.noReviews}>No reviews yet.</Text>
                }
              />

              <TouchableOpacity
                style={[styles.button, { backgroundColor: "#ccc", marginTop: 15 }]}
                onPress={() => setReviewModalVisible(false)}
              >
                <Text style={{ textAlign: "center", color: "#333" }}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F5F5F5" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#1ABC9C",
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
    alignItems: "center",
  },
  maidImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: "bold", color: "#333" },
  infoText: { fontSize: 14, color: "#666", marginBottom: 2 },
  button: {
    backgroundColor: "#1ABC9C",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    minWidth: 120,
  },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    maxHeight: "80%",
  },
  modalName: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    color: "#1ABC9C",
    marginBottom: 15,
  },
  noReviews: { textAlign: "center", color: "#777", marginVertical: 20 },
  reviewCard: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  comment: { fontSize: 15, color: "#333", fontStyle: "italic" },
  rating: { marginTop: 5, fontWeight: "bold", color: "#1ABC9C" },
});
