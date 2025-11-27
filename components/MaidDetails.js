import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, Image } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebaseConfig';

const MaidDetails = ({ navigation }) => {
  const [maids, setMaids] = useState([]);
  const [loading, setLoading] = useState(true);

  // Array of default images
  const defaultImages = [
    "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/1181691/pexels-photo-1181691.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/762020/pexels-photo-762020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
  ];

  // Cache for consistent random image assignment
  const imageCache = new Map();

  // Get or create cached random image for a maid
  const getCachedRandomImage = (maidId) => {
    if (!imageCache.has(maidId)) {
      const index = Math.floor(Math.random() * defaultImages.length);
      imageCache.set(maidId, defaultImages[index]);
    }
    return imageCache.get(maidId);
  };

  useEffect(() => {
    const fetchMaids = async () => {
      try {
        const maidCol = collection(db, 'maids');
        const maidSnapshot = await getDocs(maidCol);
        const maidList = maidSnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            // Use cached random image if no image exists
            image: data.image || getCachedRandomImage(doc.id)
          };
        });
        setMaids(maidList);
      } catch (error) {
        console.error('Error fetching maids:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMaids();
  }, []);

  const handleBookNow = (maid) => {
    navigation.navigate('BookMaid', { maid });
  };

  if (loading) return <ActivityIndicator size="large" color="blue" />;

  if (maids.length === 0) {
    return <Text style={styles.text}>No maids available</Text>;
  }

  return (
    <FlatList
      data={maids}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image 
            source={{ uri: item.image }} 
            style={styles.image}
            onError={(e) => console.warn(`Error loading image for ${item.name}:`, e.nativeEvent.error)}
          />
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.infoText}>Experience: {item.experience}</Text>
          <Text style={styles.infoText}>Work: {item.work}</Text>
          <Text style={styles.infoText}>Location: {item.location || 'Not specified'}</Text>
          
          <TouchableOpacity 
            style={styles.button} 
            onPress={() => handleBookNow(item)}
          >
            <Text style={styles.buttonText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  text: { 
    padding: 20, 
    textAlign: 'center',
    color: '#666'
  },
  card: { 
    backgroundColor: '#fff',
    margin: 10, 
    padding: 15, 
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  name: { 
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#333',
    marginVertical: 8
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4
  },
  image: { 
    width: 100, 
    height: 100, 
    borderRadius: 50,
    backgroundColor: '#f0f0f0'
  },
  button: { 
    backgroundColor: '#1ABC9C',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 12,
    minWidth: 120
  },
  buttonText: { 
    color: '#fff', 
    textAlign: 'center',
    fontWeight: '600'
  }
});

export default MaidDetails;
