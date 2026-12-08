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
import { getAccessToken } from "../../UserInfo/userAuth";
import axios from "axios";
import {
  createGroupChat,
  findConversationOrCreateNewOne,
  startConversation,
} from "@/services/chatService";
import { router } from "expo-router";
import { getUserData } from "../../UserInfo/userInfo";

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

const API_BASE_URL = "https://your-api.example.com";

export default function SearchNewChats({ currentUserId }: SearchNewChatsProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Person[]>([]);
  const [recentChats, setRecentChats] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newGroupChatPeopleList, setNewGroupChatPeopleList] = useState<
    Person[]
  >([]);

  //   useEffect(() => {
  //     const controller = new AbortController();

  //     async function loadRecentChats() {
  //       try {
  //         const response = await fetch(
  //           `${API_BASE_URL}/users/${encodeURIComponent(currentUserId)}/recent-chats`,
  //           { signal: controller.signal },
  //         );

  //         if (!response.ok) throw new Error("Could not load recent chats.");

  //         const data: Person[] = await response.json();
  //         setRecentChats(data.filter((person) => person.id !== currentUserId));
  //       } catch (err) {
  //         if (!controller.signal.aborted)
  //           setError(
  //             err instanceof Error ? err.message : "Something went wrong.",
  //           );
  //       }
  //     }

  //     loadRecentChats();
  //     return () => controller.abort();
  //   }, [currentUserId]);

  useEffect(() => {
    const trimmedQuery = query.trim();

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
        const token = await getAccessToken();

        if (!token) {
          Alert.alert("Error", "You are not logged in.");
          return;
        }

        const response = await axios.get(
          `${process.env.EXPO_PUBLIC_API_URL}/api/Users/?q=${encodeURIComponent(trimmedQuery)}`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        console.log(response.data);
        console.log("hi");

        if (!response.data) throw new Error("Search failed. Please try again.");

        const data: Person[] = response.data;
        setResults(data.filter((person) => person.id !== currentUserId));
        console.log(
          "__________",
          data.filter((person) => person.id !== currentUserId),
        );
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, currentUserId]);

  const isSearching = query.trim().length > 0;
  const people = isSearching ? results : recentChats;

  async function onSelectPerson(item: Person) {
    try {
      const token = await getAccessToken();

      if (!token) {
        Alert.alert("Error", "You are not logged in.");
        return;
      }
      console.log(item);
      const createOrFindConversation:
        { id: string; DmUsername: string } | undefined =
        await findConversationOrCreateNewOne(item.id, token);
      if (createOrFindConversation) {
        router.push({
          pathname: "/conversation/[id]",
          params: {
            id: String(createOrFindConversation.id),
            DmUsername: item.username,
          },
        });
      } else {
        const value = await startConversation(item.id, token);
        console.log("new chat value", value);
        console.log("i do not know where this is from", item.id);
        router.push({
          pathname: "/conversation/[id]",
          params: {
            id: String(value.id),
            DmUsername: item.username,
          },
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  function addUserToGCThread(person: Person) {
    setNewGroupChatPeopleList((prev) =>
      prev.some((user) => user.id === person.id)
        ? prev.filter((user) => user.id !== person.id)
        : [...prev, person],
    );
  }

  function removePerson(id: string) {
    setNewGroupChatPeopleList((prev) =>
      prev.filter((person) => person.id !== id),
    );
  }

  async function createGC() {
    try {
      const [userData, token] = await Promise.all([
        getUserData(),
        getAccessToken(),
      ]);
      if (!token) {
        Alert.alert("Error", "You are not logged in.");
        return;
      }
      console.log("userData");
      createGroupChat([...newGroupChatPeopleList, userData], token);
    } catch (error) {
      console.log(error);
    }

    // try {
    //   const token = await getAccessToken();

    //   if (!token) {
    //     Alert.alert("Error", "You are not logged in.");
    //     return;
    //   }
    //   const createOrFindConversation:
    //     { id: string; DmUsername: string } | undefined =
    //     await findConversationOrCreateNewOne(item.id, token);
    //   if (createOrFindConversation) {
    //     router.push({
    //       pathname: "/conversation/[id]",
    //       params: {
    //         id: String(createOrFindConversation.id),
    //         DmUsername: item.username,
    //       },
    //     });
    //   } else {
    //     const value = await startConversation(item.id, token);
    //     console.log("new chat value", value);
    //     console.log("i do not know where this is from", item.id);
    //     router.push({
    //       pathname: "/conversation/[id]",
    //       params: {
    //         id: String(value.id),
    //         DmUsername: item.username,
    //       },
    //     });
    //   }
    // } catch (error) {
    //   console.log(error);
    // }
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
      {newGroupChatPeopleList.length > 0 ? (
        <>
          <FlatList
            className="flex-none mt-4"
            data={newGroupChatPeopleList}
            keyExtractor={(person) => person.id}
            horizontal
            renderItem={({ item }) => (
              <View className="flex-row items-center self-start rounded-full border border-gray-300 pl-3 pr-1 py-1 bg-blue-100/30">
                <Text className="mr-2">{item.username}</Text>

                <Pressable
                  onPress={() => removePerson(item.id)}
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
            onPress={createGC}
            className="w-flex-1 h-10 mt-4 justify-center items-center"
          >
            <Text className="text-bold border-2 border-neutral-300 px-4 pt-3 pb-2 leading-none rounded-full">
              Create Group Chat
            </Text>
          </Pressable>
        </>
      ) : (
        <View></View>
      )}

      <Text className="mb-2 mt-5 text-sm font-semibold text-neutral-500">
        {isSearching ? "People" : "Recent chats"}
      </Text>

      {loading ? (
        <ActivityIndicator className="mt-6" />
      ) : error ? (
        <Text className="mt-4 text-[15px] text-neutral-500">{error}</Text>
      ) : people.length === 0 ? (
        <Text className="mt-4 text-[15px] text-neutral-500">
          {isSearching ? "No people found." : "No recent chats yet."}
        </Text>
      ) : (
        <FlatList
          data={people}
          keyExtractor={(person) => person.id}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => onSelectPerson(item)}
              className="min-h-16 flex-row items-center py-2 active:opacity-60"
            >
              <View className="flex-1 min-h-16 flex-row items-center py-2 active:opacity-60">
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
                    {item.username}
                  </Text>

                  {item.username ? (
                    <Text className="mt-0.5 text-sm text-neutral-500">
                      @{item.username}
                    </Text>
                  ) : null}
                </View>
              </View>
              <Pressable
                onPress={() => addUserToGCThread(item)}
                className="flex-2 justify-center items-center"
              >
                <View className="border-2 border-neutral-100 w-8 h-8 rounded-full justify-center items-center">
                  <Text className="font-bold text-2xl leading-none text-center">
                    +
                  </Text>
                </View>
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
