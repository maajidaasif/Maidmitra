// MaidRegister.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { db } from "../firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "expo-router";

// Options
const workOptions = [
  "Cleaning",
  "Cooking",
  "Laundry",
  "Babysitter",
  "Gardening",
  "Grocery & Errands",
  "Pet Care",
  "Options",
];
const experienceOptions = [
  "Less than 1 year",
  "1-2 years",
  "2-5 years",
  "5+ years",
];
const maritalStatusOptions = ["Married", "Unmarried"];

export default function MaidRegister() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedWorks, setSelectedWorks] = useState<string[]>([]);
  const [customWork, setCustomWork] = useState("");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");

  const toggleWork = (work: string) => {
    if (selectedWorks.includes(work)) {
      setSelectedWorks(selectedWorks.filter((w) => w !== work));
      if (work === "Options") {
        setCustomWork("");
      }
    } else {
      setSelectedWorks([...selectedWorks, work]);
    }
  };

  const handleRegister = async () => {
    if (
      !name ||
      !phone ||
      selectedWorks.length === 0 ||
      !experience ||
      !location ||
      !maritalStatus
    ) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    try {
      let worksList = [...selectedWorks];

      // Replace "Options" with customWork if filled
      if (worksList.includes("Options")) {
        worksList = worksList.filter((w) => w !== "Options");
        if (customWork.trim()) {
          worksList.push(customWork.trim());
        }
      }

      const worksString = worksList.join(", ");

      // Array of default profile images
      const defaultImages = [
        "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/1181691/pexels-photo-1181691.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/762020/pexels-photo-762020.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
      ];
      
      // Get a random image
      const randomImage = defaultImages[Math.floor(Math.random() * defaultImages.length)];

      await addDoc(collection(db, "maids"), {
        name,
        phone,
        work: worksString,
        experience,
        location,
        maritalStatus,
        image: randomImage,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Success", "Maid registered successfully!");
      router.push("/(auth)/services");
    } catch (error) {
      console.error("Error adding maid:", error);
      Alert.alert("Error", "Could not register maid");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Register Maid</Text>

      {/* Name */}
      <TextInput
        style={styles.input}
        placeholder="Name"
        value={name}
        onChangeText={setName}
      />

      {/* Phone */}
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />

      {/* Work Multi-Select */}
      <Text style={styles.label}>Select Work</Text>
      <View style={styles.workContainer}>
        {workOptions.map((work) => (
          <TouchableOpacity
            key={work}
            style={[
              styles.workOption,
              selectedWorks.includes(work) ? styles.workSelected : {},
            ]}
            onPress={() => toggleWork(work)}
          >
            <Text
              style={{
                color: selectedWorks.includes(work) ? "#fff" : "#333",
                fontWeight: "600",
              }}
            >
              {work}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Custom Work Input if "Options" is selected */}
      {selectedWorks.includes("Options") && (
        <TextInput
          style={styles.input}
          placeholder="Enter custom work"
          value={customWork}
          onChangeText={setCustomWork}
        />
      )}

      {/* Experience */}
      <Text style={styles.label}>Experience</Text>
      <View style={styles.dropdownContainer}>
        {experienceOptions.map((exp) => (
          <TouchableOpacity
            key={exp}
            style={[
              styles.dropdownOption,
              experience === exp ? styles.dropdownSelected : {},
            ]}
            onPress={() => setExperience(exp)}
          >
            <Text
              style={{
                color: experience === exp ? "#fff" : "#333",
                fontWeight: "600",
              }}
            >
              {exp}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Marital Status */}
      <Text style={styles.label}>Marital Status</Text>
      <View style={styles.dropdownContainer}>
        {maritalStatusOptions.map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.dropdownOption,
              maritalStatus === status ? styles.dropdownSelected : {},
            ]}
            onPress={() => setMaritalStatus(status)}
          >
            <Text
              style={{
                color: maritalStatus === status ? "#fff" : "#333",
                fontWeight: "600",
              }}
            >
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Location */}
      <TextInput
        style={styles.input}
        placeholder="Location"
        value={location}
        onChangeText={setLocation}
      />

      {/* Register Button */}
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register Maid</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f2f6fa", // same as Booking page
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#2E86C1", // blue like booking page title
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    boxShadow: "0px 3px 5px rgba(0, 0, 0, 0.05)",
    elevation: 2,
  },
  label: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    color: "#2E86C1",
  },
  workContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },
  workOption: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    marginRight: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  workSelected: {
    backgroundColor: "#2E86C1",
    borderColor: "#2E86C1",
  },
  dropdownContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },
  dropdownOption: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 12,
    marginRight: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
  },
  dropdownSelected: {
    backgroundColor: "#2E86C1",
    borderColor: "#2E86C1",
  },
  button: {
    backgroundColor: "#2E86C1",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    boxShadow: "0px 3px 5px rgba(0, 0, 0, 0.05)",
    elevation: 2,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.7,
  },
});
