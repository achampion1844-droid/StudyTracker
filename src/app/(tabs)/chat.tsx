import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChatList, type ChatListItem } from "@kesha-antonov/react-native-chat";
import { router } from "expo-router";

import {
  ConversationType,
  deleteUserLinkToChat,
  getChatUsers,
  startConversation,
} from "../../services/chatService";
import { getAccessToken } from "../../../UserInfo/userAuth";
import { getUserData, type userDataType } from "../../../UserInfo/userInfo";

type ChatUser = {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  chatId?: string | null;
  lastMessage?: string;
};

type ChatListUser = {
  _id: string | number;
  name?: string;
};

export default function ChatPage() {
  const [chats, setChats] = useState<ChatListItem[]>([]);
  const [me, setMe] = useState<ChatListUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openingUserId, setOpeningUserId] = useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [userData, token] = await Promise.all([
          getUserData(),
          getAccessToken(),
        ]);

        if (!token) {
          setError("You are not logged in.");
          return;
        }

        if (!userData) {
          setError("Could not load your account.");
          return;
        }

        const currentUser = userData as userDataType;
        setMe({ _id: currentUser.id, name: currentUser.name });

        const data = await getChatUsers(token, currentUser.id);
        setChats(data);
      } catch (err) {
        console.error("Error loading chats:", err);
        setError("Failed to load chats.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  async function handleUserPress(chat: ChatListItem) {
    router.push({
      pathname: "/conversation/[id]",
      params: {
        id: String(chat.id),
        DmUsername: chat.title,
      },
    });
  }

  async function deleteChat(selectedChats: ConversationType[]) {
    const token = await getAccessToken();

    if (!token) {
      Alert.alert("Error", "You are not logged in.");
      return;
    }
    const copyOfChats = chats;
    const idsToDelete = new Set(selectedChats.map((c) => c.id));
    setChats((prev) => prev.filter((chat) => !idsToDelete.has(chat.id)));
    try {
      await Promise.all(
        selectedChats.map((chat) => deleteUserLinkToChat(token, chat.id, me)),
      );
    } catch (error) {
      setChats(copyOfChats);
      console.log(error);
      console.log("error at deleteChat");
    }
  }

  if (error) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-white">
        <Text className="mt-10 text-center text-red-500">{error}</Text>
      </SafeAreaView>
    );
  }

  if (loading || !me) return <ActivityIndicator size="large" color="#1C02E3" />;

  return (
    <ChatList
      chats={chats}
      user={me}
      isLoading={loading}
      onPressChat={(chat) => handleUserPress(chat)}
      onPressNewChat={() => router.push("/searchNewChats")}
      onDeleteChats={(chat) => deleteChat(chat)}
    />
  );
}
