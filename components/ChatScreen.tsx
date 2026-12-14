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
  getReplies,
  postConversationMessages,
  Reply,
} from "../src/services/chatService";
import { getUserData, userDataType } from "../UserInfo/userInfo";
import axios from "axios";
import { connectChatSocket } from "../src/services/webSocket";

type ApiReaction = {
  id: number;
  message: number; // ID of the reacted-to message
  user: number; // ID of the user who reacted
  emoji: string;
  created_at: string;
};

type ChatMessageWithReactions = IMessage & {
  reactions?: { emoji: string; userIds: number[] }[];
};

interface ChatMessage extends IMessage {
  reactions?: MessageReaction[];
}

function formatMessagesWithReactions(
  rawMessages: any[],
  apiReactions: ApiReaction[],
): ChatMessageWithReactions[] {
  return rawMessages.map((message) => {
    const messageReactions = apiReactions.filter(
      (r) => r.message === message.id,
    );

    const groupedReactions = Object.values(
      messageReactions.reduce<
        Record<string, { emoji: string; userIds: number[] }>
      >((groups, reaction) => {
        groups[reaction.emoji] ??= {
          emoji: reaction.emoji,
          userIds: [],
        };
        groups[reaction.emoji].userIds.push(reaction.user);
        return groups;
      }, {}),
    );

    return {
      _id: message.id,
      text: message.text,
      createdAt: new Date(message.created_at),
      user: { _id: message.sender.id },
      reactions: groupedReactions,
    };
  });
}

export default function ChatScreen({ id }: { id: string }) {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [userData, setUserData] = useState<{
    _id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let cancelled = false;

    async function initializeSocket() {
      const token = await getAccessToken();

      if (!token || !id || cancelled) return;

      socket = connectChatSocket(String(id), token);

      socket.onopen = () => {
        console.log("WebSocket connected:", id);
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);

        console.log("New WebSocket message:", data);
      };

      socket.onerror = (error) => {
        console.log("WebSocket error:", error);
      };

      socket.onclose = (event) => {
        console.log("WebSocket disconnected:", event.code);
      };
    }

    initializeSocket();

    return () => {
      cancelled = true;
      socket?.close();
    };
  }, [id]);

  useEffect(() => {
    async function loadChatScreen() {
      try {
        setLoading(true);
        const [user, token] = await Promise.all([
          getUserData(),
          getAccessToken(),
        ]);
        if (!user || !token) return;
        setUserData({ _id: user.id, name: user.name });

        const [reactionData, messageData] = await Promise.all([
          getReplies(token, id),
          getConversationMessages(id, token),
        ]);

        const apiReactions: ApiReaction[] = reactionData ?? [];
        const rawMessages = Array.isArray(messageData)
          ? messageData
          : messageData.results;

        setReplies(apiReactions);
        setMessages(formatMessagesWithReactions(rawMessages, apiReactions));
      } catch (error) {
        console.error("Failed to load chat screens:", error);
      } finally {
        setLoading(false);
      }
    }
    loadChatScreen();
  }, [id]);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let cancelled = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    async function initializeSocket() {
      const token = await getAccessToken();

      if (!token || !id || cancelled) return;

      socket = connectChatSocket(String(id), token);

      socket.onopen = () => {
        console.log("WebSocket connected:", id);
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);

        console.log("New WebSocket message:", data.message);

        const formattedMessages = formatMessagesWithReactions(
          [data.message],
          [],
        );

        setMessages((previousMessages) => {
          const alreadyExists = previousMessages.some(
            (message) => String(message._id) === String(data.message.id),
          );

          if (alreadyExists) {
            return previousMessages;
          }

          return Chat.append(previousMessages, formattedMessages);
        });
      };

      socket.onerror = (error) => {
        console.log("WebSocket error:", error);
      };

      socket.onclose = (event) => {
        console.log("WebSocket disconnected:", event.code);

        if (!cancelled && event.code !== 4401 && event.code !== 4403) {
          console.log("Reconnecting in 3 seconds...");

          reconnectTimer = setTimeout(() => {
            initializeSocket();
          }, 3000);
        }
      };
    }

    initializeSocket();

    return () => {
      cancelled = true;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      socket?.close();
    };
  }, [id]);

  const onSend = useCallback(
    async (newMessages: IMessage[] = []) => {
      try {
        const token = await getAccessToken();

        if (!token || !newMessages[0]) return;

        await postConversationMessages(id, token, newMessages[0].text, null);
      } catch (error) {
        console.error("Failed to send message:", error);
      }
    },
    [id],
  );

  const handleReactionPress = async (message: IMessage, emoji: string) => {
    if (!userData) return;

    const userId = userData._id;
    const reaction = message.reactions?.find((item) => item.emoji === emoji);
    const alreadyReacted = reaction?.userIds.some(
      (id) => String(id) === String(userId),
    );

    const method = alreadyReacted ? "DELETE" : "POST";

    try {
      const token = await getAccessToken();
      if (!token) return;

      if (method === "POST") {
        const response = await axios.post(
          `${process.env.EXPO_PUBLIC_API_URL}/api/conversations/${id}/reactions/`,
          { message: message._id, user: userId, emoji: emoji },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
      }
      if (method === "DELETE") {
        const reply = replies.find(
          (reply) =>
            reply.emoji === emoji &&
            reaction?.userIds.some((id) => id === userData._id) &&
            reply.message === message._id,
        );

        if (!reply) return;

        await axios.delete(
          `${process.env.EXPO_PUBLIC_API_URL}/api/conversations/${id}/reactions/${reply?.id}/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
      }
      setMessages((previous) =>
        Chat.toggleReaction(previous, message._id, emoji, userId),
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("addNewAssignment Status:", error.response?.status);
        console.log("Error data:", error.response?.data);
      }
    }
  };

  if (loading || !userData) {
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
          reactions={{ onReactionPress: handleReactionPress }}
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
