import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { router } from "expo-router";
import { getAccessToken } from "../../UserInfo/userAuth";
import { getUserData } from "../../UserInfo/userInfo";
import {
  createGroupChat,
  findConversationOrCreateNewOne,
  startConversation,
} from "@/services/chatService";
import * as SecureStore from "expo-secure-store";

type Person = {
  id: string;
  username: string;
  name?: string;
  avatarUrl?: string | null;
  firstName?: string;
  email?: string;
};

type SearchNewChatsProps = {
  currentUserId: string;
};

const MAX_HISTORY_ITEMS = 5;

export default function SearchNewChats({ currentUserId }: SearchNewChatsProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Person[]>([]);
  const [searchHistory, setSearchHistory] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedGroupUsers, setSelectedGroupUsers] = useState<Person[]>([]);

  // Tie the storage key to currentUserId so different accounts don't share history
  const historyStorageKey = `chat_search_history_${currentUserId}`;

  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0;
  const people = isSearching ? results : searchHistory;

  async function requireToken(): Promise<string | null> {
    const token = await getAccessToken();
    if (!token) {
      Alert.alert("Error", "You are not logged in.");
      return null;
    }
    return token;
  }

  // 1. Load saved history from device storage when the screen opens
  useEffect(() => {
    async function loadHistory() {
      try {
        const saved = await SecureStore.getItemAsync(historyStorageKey);
        if (saved) {
          setSearchHistory(JSON.parse(saved));
        }
      } catch (err) {
        console.log("Failed to load history:", err);
      }
    }
    loadHistory();
  }, [historyStorageKey]);

  // 2. Save a person to the top of the history list
  async function saveToHistory(person: Person) {
    try {
      const updatedHistory = [
        person,
        ...searchHistory.filter((item) => item.id !== person.id),
      ].slice(0, MAX_HISTORY_ITEMS);

      setSearchHistory(updatedHistory);
      await SecureStore.setItemAsync(
        historyStorageKey,
        JSON.stringify(updatedHistory),
      );
    } catch (err) {
      console.log("Failed to save history:", err);
    }
  }

  // 3. Clear all history
  async function clearHistory() {
    try {
      setSearchHistory([]);
      await SecureStore.deleteItemAsync(historyStorageKey);
    } catch (err) {
      console.log("Failed to clear history:", err);
    }
  }

  useEffect(() => {
    if (!trimmedQuery) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timeout = setTimeout(async () => {
      try {
        const token = await requireToken();
        if (!token) return;

        const response = await axios.get<Person[]>(
          `${process.env.EXPO_PUBLIC_API_URL}/api/Users/`,
          {
            params: { q: trimmedQuery },
            signal: controller.signal,
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const filtered = response.data.filter(
          (person) => person.id !== currentUserId,
        );
        setResults(filtered);
      } catch (err) {
        if (!axios.isCancel(err)) {
          setError("Search failed. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [trimmedQuery, currentUserId]);

  async function onSelectPerson(person: Person) {
    try {
      const token = await requireToken();
      if (!token) return;

      // Save this person to history right when tapped
      await saveToHistory(person);

      const conversation =
        (await findConversationOrCreateNewOne(person.id, token)) ?? //in this findConversationOrCreateNewOne, i need to filter out the group chats and only find the dms
        (await startConversation(person.id, token));

      router.push({
        pathname: "/conversation/[id]",
        params: {
          id: String(conversation.id),
          DmUsername: person.username,
        },
      });
    } catch (err) {
      Alert.alert("Error", "Could not open conversation.");
    }
  }

  function toggleGroupUser(person: Person) {
    setSelectedGroupUsers((prev) =>
      prev.some((user) => user.id === person.id)
        ? prev.filter((user) => user.id !== person.id)
        : [...prev, person],
    );
  }

  async function handleCreateGroupChat() {
    try {
      const [userData, token] = await Promise.all([
        getUserData(),
        requireToken(),
      ]);
      if (!token || !userData) return;

      const newChat = await createGroupChat(
        [...selectedGroupUsers, userData],
        token,
      );

      if (newChat?.id) {
        router.push({
          pathname: "/conversation/[id]",
          params: { id: String(newChat.id) },
        });
      }
    } catch (err) {
      Alert.alert("Error", "Could not create group chat.");
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white px-4">
      <Text className="mb-4 mt-3 text-2xl font-bold text-neutral-950">
        New chat
      </Text>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search people"
        placeholderTextColor="#8A8A8A"
        accessibilityLabel="Search people"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        className="h-12 rounded-xl bg-neutral-100 px-4 text-base text-neutral-950"
      />

      {selectedGroupUsers.length > 0 && (
        <View className="mt-4">
          <FlatList
            data={selectedGroupUsers}
            keyExtractor={(person) => person.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
            renderItem={({ item }) => (
              <View className="flex-row items-center rounded-full border border-gray-300 bg-blue-100/30 py-1 pl-3 pr-1">
                <Text className="mr-2">{item.username}</Text>
                <Pressable
                  onPress={() => toggleGroupUser(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.username}`}
                  hitSlop={8}
                  className="h-7 w-7 items-center justify-center rounded-full bg-red-100"
                >
                  <Text className="text-base font-bold text-red-700">×</Text>
                </Pressable>
              </View>
            )}
          />
          <Pressable
            onPress={handleCreateGroupChat}
            className="mt-4 h-10 items-center justify-center rounded-full border-2 border-neutral-300"
          >
            <Text className="font-bold text-neutral-950">
              Create Group Chat ({selectedGroupUsers.length})
            </Text>
          </Pressable>
        </View>
      )}

      {/* Section Header with Clear History button */}
      <View className="mb-2 mt-5 flex-row items-center justify-between">
        <Text className="text-sm font-semibold text-neutral-500">
          {isSearching ? "People" : "Recently viewed"}
        </Text>

        {!isSearching && searchHistory.length > 0 && (
          <Pressable onPress={clearHistory} hitSlop={8}>
            <Text className="text-sm font-medium text-blue-600">Clear</Text>
          </Pressable>
        )}
      </View>

      {loading ? (
        <ActivityIndicator className="mt-6" />
      ) : error ? (
        <Text className="mt-4 text-[15px] text-neutral-500">{error}</Text>
      ) : people.length === 0 ? (
        <Text className="mt-4 text-[15px] text-neutral-500">
          {isSearching ? "No people found." : "No recently viewed people."}
        </Text>
      ) : (
        <FlatList
          data={people}
          keyExtractor={(person) => person.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isSelected = selectedGroupUsers.some((u) => u.id === item.id);
            const displayName = item.name || item.username;

            return (
              <View className="min-h-16 flex-row items-center py-2">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onSelectPerson(item)}
                  className="flex-1 flex-row items-center active:opacity-60"
                >
                  {item.avatarUrl ? (
                    <Image
                      source={{ uri: item.avatarUrl }}
                      className="h-11 w-11 rounded-full bg-neutral-200"
                    />
                  ) : (
                    <View className="h-11 w-11 items-center justify-center rounded-full bg-neutral-200">
                      <Text className="text-lg font-semibold text-neutral-700">
                        {item.username.trim().charAt(0).toUpperCase() || "?"}
                      </Text>
                    </View>
                  )}

                  <View className="ml-3">
                    <Text className="text-base font-semibold text-neutral-950">
                      {displayName}
                    </Text>
                    <Text className="mt-0.5 text-sm text-neutral-500">
                      @{item.username}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => toggleGroupUser(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Toggle ${item.username} for group chat`}
                  className={`h-8 w-8 items-center justify-center rounded-full border-2 ${
                    isSelected
                      ? "border-blue-500 bg-blue-500"
                      : "border-neutral-200"
                  }`}
                >
                  <Text
                    className={`text-xl font-bold leading-none ${
                      isSelected ? "text-white" : "text-neutral-950"
                    }`}
                  >
                    {isSelected ? "✓" : "+"}
                  </Text>
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}
