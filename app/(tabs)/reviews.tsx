// app/(tabs)/reviews.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { db, auth } from "../firebaseConfig";
import { collection, getDocs, addDoc, serverTimestamp } from "firebase/firestore";

export default function ReviewsPage() {
  const [maids, setMaids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState<number>(0);
  const [selectedMaid, setSelectedMaid] = useState<any>(null);

  const defaultImage =
    "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

  useEffect(() => {
    const fetchMaids = async () => {
      try {
        const snapshot = await getDocs(collection(db, "maids"));
        const maidsList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMaids(maidsList);
      } catch (error) {
        console.error("Error fetching maids:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMaids();
  }, []);

  const handleSubmitReview = async () => {
    if (!auth.currentUser) {
      Alert.alert("Login Required", "Please log in to post a review.");
      return;
    }
    if (!selectedMaid || rating === 0 || !comment.trim()) {
      Alert.alert("Error", "Please select a maid, give a rating and add a comment.");
      return;
    }

    try {
      await addDoc(collection(db, "reviews"), {
        maidId: selectedMaid.id,
        maidName: selectedMaid.name,
        userId: auth.currentUser.uid,
        comment,
        rating,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Success", "Your review has been submitted!");
      setComment("");
      setRating(0);
      setSelectedMaid(null);
    } catch (error) {
      console.error("Error submitting review:", error);
      Alert.alert("Error", "Could not submit review");
    }
  };

  const renderMaidCard = (maid: any) => (
    <TouchableOpacity
      style={[
        styles.card,
        selectedMaid?.id === maid.id ? { borderColor: "#1ABC9C", borderWidth: 2 } : {},
      ]}
      onPress={() => setSelectedMaid(maid)}
    >
      <Image source={{ uri: maid.image || defaultImage }} style={styles.maidImage} />
      <Text style={styles.name}>{maid.name}</Text>
      <Text style={styles.infoText}>Work: {maid.work}</Text>
      <Text style={styles.infoText}>Experience: {maid.experience}</Text>
      <Text style={styles.infoText}>Phone: {maid.phone}</Text>
    </TouchableOpacity>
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
      <Text style={styles.title}>Maid Reviews</Text>

      <FlatList
        data={maids}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => renderMaidCard(item)}
      />

      {selectedMaid && (
        <View style={styles.reviewBox}>
          <Text style={styles.subTitle}>Review for {selectedMaid.name}</Text>

          {/* Rating input */}
          <TextInput
            style={styles.input}
            placeholder="Rating (1-5)"
            keyboardType="numeric"
            value={rating ? rating.toString() : ""}
            onChangeText={(text) => setRating(Number(text))}
          />

          {/* Comment input */}
          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Write your comment"
            multiline
            value={comment}
            onChangeText={setComment}
          />

          <TouchableOpacity style={styles.button} onPress={handleSubmitReview}>
            <Text style={styles.buttonText}>Submit Review</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F5F5F5" },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 15, textAlign: "center", color: "#1ABC9C" },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  maidImage: { width: 100, height: 100, borderRadius: 50, marginBottom: 8 },
  name: { fontSize: 18, fontWeight: "bold", color: "#333" },
  infoText: { fontSize: 14, color: "#666" },
  reviewBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 12,
    elevation: 2,
  },
  subTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, color: "#1ABC9C" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  button: { backgroundColor: "#1ABC9C", padding: 12, borderRadius: 8, marginTop: 5 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
