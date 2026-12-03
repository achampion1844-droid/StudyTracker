// import { useEffect, useState } from "react";
// import { View, Text, FlatList, ActivityIndicator } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// import { getChatUsers } from "../../services/chatService";
// import { getAccessToken } from "../../../UserInfo/userAuth";
// import { TouchableOpacity, Alert } from "react-native";
// import { router } from "expo-router";
// import { startConversation } from "../../services/chatService";
// import { ChatList, ChatListItem } from "@kesha-antonov/react-native-chat";

// type User = {
//   id: number;
//   username: string;
//   first_name: string;
//   last_name: string;
//   chatId: string;
// };

// export default function ChatPage() {
//   const [openingUserId, setOpeningUserId] = useState<number | null>(null);
//   const [users, setUsers] = useState<User[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   async function handleUserPress(userId: number) {
//     if (openingUserId !== null) return;

//     setOpeningUserId(userId);

//     try {
//       const token = await getAccessToken();

//       if (!token) {
//         Alert.alert("Error", "You are not logged in.");
//         return;
//       }

//       const user: User | undefined = users.find((user) => user.id == userId);
//       console.log(user);
//       if (!user) return;
//       if (user.chatId === null) {
//         const conversation = await startConversation(userId, token);
//         console.log(conversation);
//         router.push({
//           pathname: "/conversation/[id]",
//           params: {
//             id: String(conversation.id),
//             DmUsername: user.username,
//           },
//         });
//       } else {
//         router.push({
//           pathname: "/conversation/[id]",
//           params: {
//             id: String(user.chatId),
//             DmUsername: user.username,
//           },
//         });
//       }
//       //   const conversation = await startConversation(userId, token);
//     } catch (error) {
//       console.error("Failed to start conversation:", error);
//       Alert.alert("Error", "Could not open conversation.");
//     } finally {
//       setOpeningUserId(null);
//     }
//   }

//   useEffect(() => {
//     async function loadUsers() {
//       try {
//         const token = await getAccessToken();

//         if (!token) {
//           setError("You are not logged in.");
//           return;
//         }

//         const data = await getChatUsers(token);
//         setUsers(Array.isArray(data) ? data : data.results);
//       } catch (error) {
//         console.error("Error loading users:", error);
//         setError("Failed to load users.");
//       } finally {
//         setLoading(false);
//       }
//     }

//     loadUsers();
//   }, []);

//   return (
//     <SafeAreaView edges={["top"]} className="flex-1 bg-white">
//       <View className="px-5 py-4">
//         <Text className="text-2xl font-bold text-gray-900">Users</Text>
//       </View>

//       {loading ? (
//         <ActivityIndicator size="large" color="#1C02E3" />
//       ) : error ? (
//         <Text className="mt-10 text-center text-red-500">{error}</Text>
//       ) : (
//         <FlatList
//           data={users}
//           keyExtractor={(item) => String(item.id)}
//           renderItem={({ item }) => (
//             <TouchableOpacity
//               onPress={() => handleUserPress(item.id)}
//               disabled={openingUserId !== null}
//               className="flex-row items-center border-b border-gray-200 px-4 py-4"
//             >
//               <View className="h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
//                 <Text className="text-lg font-bold text-indigo-700">
//                   {(item.first_name || item.username).charAt(0).toUpperCase()}
//                 </Text>
//               </View>

//               <View className="ml-4 flex-1">
//                 <Text className="text-base font-semibold text-gray-900">
//                   {`${item.first_name} ${item.last_name}`.trim() ||
//                     item.username}
//                 </Text>

//                 <Text className="text-sm text-gray-500">@{item.username}</Text>
//               </View>

//               {openingUserId === item.id ? (
//                 <ActivityIndicator size="small" color="#1C02E3" />
//               ) : null}
//             </TouchableOpacity>
//           )}
//           ListEmptyComponent={
//             <Text className="mt-10 text-center text-gray-500">
//               No users found.
//             </Text>
//           }
//         />
//       )}
//     </SafeAreaView>
//   );
// }

import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChatList, type ChatListItem } from "@kesha-antonov/react-native-chat";
import { router } from "expo-router";

import { getChatUsers, startConversation } from "../../services/chatService";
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
      console.log(user);
      if (!user) return;
      if (user.id === null) {
        const conversation = await startConversation(userId, token);
        console.log(conversation);
        router.push({
          pathname: "/conversation/[id]",
          params: {
            id: String(conversation.id),
            DmUsername: user.title,
          },
        });
      } else {
        router.push({
          pathname: "/conversation/[id]",
          params: {
            id: String(user.id),
            DmUsername: user.title,
          },
        });
      }
    } catch (error) {
      console.error("Failed to start conversation:", error);
      Alert.alert("Error", "Could not open conversation.");
    } finally {
      setOpeningUserId(null);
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

        const data = await getChatUsers(token);
        const users: ChatUser[] = Array.isArray(data) ? data : data.results;
        // console.log("_________________", users);
        const existingChats: ChatListItem[] = users
          .filter((person) => person.chatId != null)
          .map((person) => ({
            id: String(person.chatId),
            lastMessage: person.lastMessage,
            title:
              `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim() ||
              person.username,
          }));
        console.log("_________________", existingChats);
        setChats(existingChats);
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
      onPressNewChat={() => router.push("/searchNewChats")} //router.push("/new-chat")
    />
  );
}
