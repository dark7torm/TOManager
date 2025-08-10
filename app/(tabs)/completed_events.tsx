import { Image, StyleSheet, View, Text, TouchableOpacity, Button, TextInput } from 'react-native';
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useRouter, useLocalSearchParams } from 'expo-router';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function CompletedEvents() {
  const local = useLocalSearchParams(); // Get the user parameter from the URL
  const [events, setEvents] = useState<{ id: string; name: string; tournament: { name: string } }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1); // State for the current page
  const [totalPages, setTotalPages] = useState(1); // Total pages from API
  const [currentGamerTag, setCurrentGamerTag] = useState(""); // Replace with the actual gamertag if available
  const [inputPage, setInputPage] = useState("1"); // State for the user-input page number
  const router = useRouter(); // Use router for navigation

  const currentUser = local.user; // Extract the user parameter from the URL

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
    const fetchEvents = async () => {
      if (!currentUser) {
        console.error("No user provided in the URL");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const variables = {
          id: currentUser, // Use the currentUser from the URL
          perPage: 5,
          page: currentPage, // Fetch events for the current page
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

        setEvents(response.data.data.user.events.nodes);
        setTotalPages(response.data.data.user.events.pageInfo.totalPages); // Set total pages
        setCurrentGamerTag(response.data.data.user.player.gamerTag);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [currentUser, currentPage]); // Re-fetch events whenever currentUser or currentPage changes

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      setInputPage(nextPage.toString()); // Update the input field
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      const prevPage = currentPage - 1;
      setCurrentPage(prevPage);
      setInputPage(prevPage.toString()); // Update the input field
    }
  };

  const handlePageInput = () => {
    const page = parseInt(inputPage, 10);
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    } else {
      alert(`Please enter a valid page number between 1 and ${totalPages}`);
    }
  };

  if (loading) {
    return <Text style={styles.loadingText}>Loading...</Text>;
  }

  if (error) {
    return <Text style={styles.errorText}>Error</Text>;
  }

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
        <Text style={styles.userInfoText}>Current User: {currentGamerTag}</Text>
        <Text style={styles.userInfoText}>ID: {currentUser}</Text>
      </View>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Completed Events</ThemedText>
      </ThemedView>
      <ThemedView style={styles.eventList}>
        {events.map((event) => (
          <TouchableOpacity
            key={event.id}
            style={styles.eventItem}
            onPress={() => router.push(`../event_sets/event_sets?eventId=${event.id}`)} // Navigate to event_sets with eventId
          >
            <Text style={styles.eventText}>
              {event.name} At {event.tournament.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ThemedView>
      <View style={styles.pagination}>
        <View style={styles.paginationControls}>
          <Button title="Previous" onPress={handlePreviousPage} disabled={currentPage === 1} />
          <Text style={styles.pageText}>
            Page{" "}
            <TextInput
              style={styles.pageInput}
              placeholder={`${currentPage}`}
              keyboardType="numeric"
              value={inputPage}
              onChangeText={setInputPage}
            />{" "}
            of {totalPages}
          </Text>
          <Button title="Next" onPress={handleNextPage} disabled={currentPage === totalPages} />
        </View>
        <Button title="Go" onPress={handlePageInput} />
      </View>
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
  eventList: {
    gap: 12,
    paddingHorizontal: 16,
  },
  eventItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  loadingText: {
    fontSize: 18,
    color: '#555',
    textAlign: 'center',
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  pagination: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  paginationControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '90%',
    marginBottom: 8,
  },
  pageText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  pageInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 4,
    width: 50,
    textAlign: 'center',
    marginHorizontal: 4,
  },
});