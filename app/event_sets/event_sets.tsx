import axios from "axios";
import React, { useState, useEffect } from "react";
import { StyleSheet, View, Text, Button, ScrollView, TextInput } from "react-native";
import { useLocalSearchParams} from "expo-router";

export default function RecentSets() {
  const { eventId } = useLocalSearchParams(); // Get eventId from the URL query parameters
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1); // State for pagination
  const [totalPages, setTotalPages] = useState(1); // Total pages from API
  const [eventName, setEventName] = useState(""); // State for event name
  const [tournamentName, setTournamentName] = useState(""); // State for tournament name
  const [inputPage, setInputPage] = useState("1"); // State for user-input page number

  const query = `query EventSets($eventId: ID!, $page: Int!, $perPage: Int!) {
    event(id: $eventId) {
      id
      name
      tournament {
        name
      }
      sets(
        page: $page
        perPage: $perPage
        sortType: STANDARD
      ) {
        pageInfo {
          totalPages
        }
        nodes {
          id
          fullRoundText
          displayScore
          wPlacement
          lPlacement
          winnerId
          slots {
            id
            entrant {
              id
              name
            }
          }
        }
      }
    }
  }`;

  const headers = {
    "content-type": "application/json",
    Accept: "application/json",
    Authorization: "Bearer " + "7993a7406cb1f43c84f3891805e6968a", // Replace with your actual token
  };

  const url = "https://api.start.gg/gql/alpha";

  useEffect(() => {
    const fetchData = async () => {
      if (!eventId) return; // Ensure eventId is available
      setLoading(true); // Set loading to true when fetching data
      try {
        const variables = {
          eventId, // Use the eventId from the URL
          page: currentPage,
          perPage: 5,
        };

        const response = await axios.post(url, { query, variables }, { headers });
        setData(response.data);
        setTotalPages(response.data.data.event.sets.pageInfo.totalPages); // Update total pages
        setEventName(response.data.data.event.name); // Set the event name
        setTournamentName(response.data.data.event.tournament.name); // Set the tournament name
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventId, currentPage]); // Re-fetch data whenever eventId or currentPage changes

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

  // Implementing gameData as requested
  var gameData: any = [];
  gameData = data;
  if (gameData) {
    gameData = gameData.data.event.sets.nodes;
  }


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>All Sets From {eventName} at {tournamentName}</Text>
      {gameData.map((match: { id: React.Key | null | undefined; fullRoundText: string; displayScore: string; slots: any[]; winnerId: any; }) => {
        // Extract scores from displayScore
        const scoreParts = match.displayScore.split(" - "); // Split the string at the " - "
        const firstScore = scoreParts[0]?.trim().split(" ").pop(); // Get the last value of the first part
        const secondScore = scoreParts[1]?.trim().split(" ").pop(); // Get the last value of the second part
  
        return (
          <View key={match.id} style={styles.matchBox}>
            <Text style={styles.roundText}>Round: {match.fullRoundText}</Text>
            {match.slots && match.slots.length === 2 && firstScore && secondScore ? (
              <>
                <Text
                  style={[
                    styles.playerText,
                    match.slots[0].entrant.id === match.winnerId ? styles.winner : styles.loser,
                  ]}
                >
                  {match.slots[0].entrant.name} ({firstScore}) {/* First player's score */}
                </Text>
                <Text style={styles.vsText}>VS</Text>
                <Text
                  style={[
                    styles.playerText,
                    match.slots[1].entrant.id === match.winnerId ? styles.winner : styles.loser,
                  ]}
                >
                  {match.slots[1].entrant.name} ({secondScore}) {/* Second player's score */}
                </Text>
              </>
            ) : (
              <Text style={styles.errorText}>Invalid match data</Text>
            )}
          </View>
        );
      })}
      <View style={styles.pagination}>
        <View style={styles.paginationControls}>
          <Button title="Previous" onPress={handlePreviousPage} disabled={currentPage === 1} />
          <View style={styles.pageTextContainer}>
            <Text style={styles.pageText}>Page</Text>
            <TextInput
              style={styles.pageInput}
              placeholder={`${currentPage}`}
              keyboardType="numeric"
              value={inputPage}
              onChangeText={setInputPage}
            />
            <Text style={styles.pageText}>of {totalPages}</Text>
          </View>
          <Button title="Next" onPress={handleNextPage} disabled={currentPage === totalPages} />
        </View>
        <Button title="Go" onPress={handlePageInput} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
  },
  matchBox: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    width: "90%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roundText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#555",
  },
  playerText: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  winner: {
    color: "green",
  },
  loser: {
    color: "red",
  },
  vsText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 8,
    color: "#555",
  },
  pagination: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },
  paginationControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "90%",
    marginBottom: 8,
  },
  pageTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pageText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginHorizontal: 4,
  },
  pageInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 4,
    width: 50,
    textAlign: "center",
  },
  loadingText: {
    fontSize: 18,
    color: "#555",
    marginTop: 20,
    textAlign: "center",
  },
  errorText: {
    fontSize: 18,
    color: "red",
    marginTop: 20,
    textAlign: "center",
  },
  scoreText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 8,
    color: "#333",
  },
});