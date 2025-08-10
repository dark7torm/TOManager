import { Image, StyleSheet, View, Text, TouchableOpacity, TextInput } from 'react-native';
import React, { useState, useEffect } from "react";
import { useRouter } from 'expo-router';
import axios from "axios";
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function HomeScreen() {
  const [currentUser, setCurrentUser] = useState(""); // State for user input
  const [currentGamerTag, setCurrentGamerTag] = useState(""); 
  const router = useRouter();

  const query = `query UserEvents($id: ID!, $perPage: Int!, $page: Int!) {
    user(id: $id) {
      player {
          gamerTag
          id
      }
      events(query: { perPage: $perPage, page: $page }) {
        pageInfo {
          totalPages
        }
        nodes {
          id
          name
          tournament {
            name
          }
        }
      }
    }
  }`;

  useEffect(() => {
    if (!currentUser) return; // Do not fetch if currentUser is empty

    const fetchEvents = async () => {
      try {
        const variables = {
          id: currentUser,
          perPage: 5,
          page: 1, // Fetch events for the current page
        };

        const headers = {
          "content-type": "application/json",
          Accept: "application/json",
          Authorization: "Bearer 7993a7406cb1f43c84f3891805e6968a", // Replace with your actual token
        };

        const response = await axios.post(
          "https://api.start.gg/gql/alpha",
          { query, variables },
          { headers }
        );
        setCurrentGamerTag(response.data.data.user.player.gamerTag);
      } catch (err) {
        console.error("Error fetching events:", err);
      }
    };

    fetchEvents();
  }, [currentUser]); // Re-fetch when currentUser changes

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }
    >
      {/* User Info Box */}
      <View style={styles.userInfoBox}>
        <Text style={styles.userInfoText}>Current GamerTag: {currentGamerTag || "N/A"}</Text>
        <Text style={styles.userInfoText}>ID: {currentUser || "Enter ID Below"}</Text>
      </View>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Home</ThemedText>
      </ThemedView>

      {/* Input Section */}
      <ThemedView style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Enter User ID:</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter User ID"
          keyboardType="numeric"
          value={currentUser}
          onChangeText={(text) => setCurrentUser(text)} // Update currentUser state
        />
      </ThemedView>

      {/* Buttons Section */}
      <ThemedView style={styles.buttonsContainer}>
        {/* Button 1: Navigate to Recent Events */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push(`/completed_events?user=${currentUser}`)} // Pass currentUser as a parameter
          disabled={!currentUser} // Disable button if currentUser is empty
        >
          <Text style={styles.buttonText}>Go to Recent Events</Text>
        </TouchableOpacity>

        {/* Button 2: Placeholder for undefined route */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push(`/active_events?user=${currentUser}`)} 
          disabled={!currentUser}
        >
          <Text style={styles.buttonText}>Manage Your Active Events</Text>
        </TouchableOpacity>

        {/* Button 3: Placeholder for undefined route */}
        <TouchableOpacity
          style={styles.button}
          // onPress={() => router.push('')} // Placeholder for future route
        >
          <Text style={styles.buttonText}>Active Events</Text>
        </TouchableOpacity>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  userInfoBox: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 10,
  },
  userInfoText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  inputContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  textInput: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    fontSize: 16,
  },
  buttonsContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  button: {
    backgroundColor: '#007BFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
});