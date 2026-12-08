import { useCallback, useState } from "react";
import {
  Chat,
  IMessage,
  MessageReaction,
} from "@kesha-antonov/react-native-chat";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useEffect } from "react";
import { ActivityIndicator } from "react-native";
import { getAccessToken } from "../UserInfo/userAuth";
import {
  getConversationMessages,
  postConversationMessages,
} from "../src/services/chatService";
import { getUserData, userDataType } from "../UserInfo/userInfo";

export default function ChatScreen({ id }: { id: string }) {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<{
    _id: string;
    name: string;
  } | null>(null);

  //this useEffect gets the user data and stores the id and name in userData
  useEffect(() => {
    async function getAsyncData() {
      const tryUserData: userDataType | false = await getUserData();
      if (!tryUserData) return;
      setUserData({ _id: tryUserData.id, name: tryUserData.name });
    }
    getAsyncData();
  }, []);

  //this useEffect trys to get all the previous messages
  useEffect(() => {
    async function loadMessages() {
      try {
        setLoading(true);

        const token = await getAccessToken();
        if (!token) return;

        const data = await getConversationMessages(id, token);
        const results = Array.isArray(data) ? data : data.results;

        const formattedMessages: IMessage[] = results.map((message: any) => {
          return {
            _id: message.id,
            text: message.text,
            createdAt: new Date(message.created_at),
            user: { _id: message.sender.id },
          };
        });

        setMessages(formattedMessages);
      } catch (error) {
        console.log("Failed to load messages:", error);
      } finally {
        setLoading(false);
      }
    }

    loadMessages();
  }, [id]);

  //i don't fully understand useCallback
  const onSend = useCallback(async (newMessages: IMessage[] = []) => {
    setMessages((previousMessages) =>
      Chat.append(previousMessages, newMessages),
    );
    try {
      const token = await getAccessToken();
      if (!token) return;
      postConversationMessages(id, token, newMessages[0].text, null);
      console.log("something went right");
    } catch (error) {
      console.log("something went wrong");
    }
  }, []);

  interface ChatMessage extends IMessage {
    reactions?: MessageReaction[];
  }
  const handleReactionPress = useCallback(
    async (message: ChatMessage, emoji: string) => {
      const token = await getAccessToken();
      if (!token) return;
      if (!userData?._id) return;

      setMessages((prev) =>
        Chat.toggleReaction(prev, message._id, emoji, userData?._id),
      );
      console.log("build the backend for the reactions");

      // try {
      //   await fetch(`${process.env.EXPO_PUBLIC_API_URL}/messages/${message._id}/reactions/`, {
      //     method: "POST",
      //     headers: {
      //       "Content-Type": "application/json",
      //       Authorization: `Bearer ${token}`,
      //     },
      //     body: JSON.stringify({ emoji }),
      //   });
      // } catch (error) {
      //   // On failure, refetch the message/reactions or roll back the optimistic update.
      //   console.error("Could not save reaction", error);
      // }
    },
    [],
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#1C02E3" />
      </View>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      {userData && (
        <Chat
          enableGestureHandlerRootView={false}
          messages={messages}
          onSend={onSend}
          user={userData}
          reactions={{
            onReactionPress: handleReactionPress,
            // (message, emoji) => {
            //   console.log("reactions", message, emoji);
            //   console.log("messages", messages);
            //   setMessages((previous) =>
            //     Chat.toggleReaction(
            //       previous,
            //       message._id,
            //       emoji,
            //       userData?._id,
            //     ),
            //   );
            // },
          }}
          reply={{
            swipe: {
              isEnabled: true,
              direction: "left",
            },
          }}
        />
      )}
    </SafeAreaView>
  );
}
