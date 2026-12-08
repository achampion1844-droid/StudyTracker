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

  async function handleUserPress(userId: number) {
    if (openingUserId !== null) return;
    setOpeningUserId(userId);
    try {
      const token = await getAccessToken();

      if (!token) {
        Alert.alert("Error", "You are not logged in.");
        return;
      }

      const user: ChatListItem | undefined = chats.find(
        (user) => user.id == userId,
      );

      if (!user) return;
      console.log("%%%%%%%%%%%%%%%%%", user);

      //   const conversation = await startConversation(userId, token);
      console.log("user", user);
      router.push({
        pathname: "/conversation/[id]",
        params: {
          id: String(user.id),
          DmUsername: user.title,
        },
      });
    } catch (error) {
      console.error("Failed to start conversation:", error);
      Alert.alert("Error", "Could not open conversation.");
    } finally {
      setOpeningUserId(null);
    }
  }

  async function deleteChat(chats: ConversationType[]) {
    const token = await getAccessToken();

    if (!token) {
      Alert.alert("Error", "You are not logged in.");
      return;
    }

    try {
      await Promise.all(
        chats.map((chat) => deleteUserLinkToChat(token, chat.id, me)),
      );
    } catch (error) {
      console.log(error);
      console.log("error at deleteChat");
    }
  }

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
      onPressChat={(chat) => handleUserPress(chat.id)}
      onPressNewChat={() => router.push("/searchNewChats")}
      onDeleteChats={(chat) => deleteChat(chat)}
    />
  );
}
