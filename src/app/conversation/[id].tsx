import { View, Text } from "react-native";
import { useLocalSearchParams, router } from "expo-router";

import ChatScreen from "../../../components/ChatScreen";
import { getChatsMessages } from "../../data/mockChats";
import { ChatHeader } from "@kesha-antonov/react-native-chat";

export default function ConversationPage() {
  const { id, DmUsername } = useLocalSearchParams<{
    id: string;
    DmUsername: string;
  }>();

  const isOnline = true;
  const typingUsers = [{ _id: "anna", name: "Anna" }];
  const openProfile = () => console.log("Open profile:", id);
  const CallButton = () => <Text>📞</Text>;

  // need to get the chat header correct
  return (
    <>
      <ChatHeader
        title={DmUsername}
        subtitle={isOnline ? "online" : "last seen recently"}
        isSubtitleActive={isOnline}
        typingUsers={typingUsers}
        avatar={{ id: id }}
        onBack={() => router.back()}
        onPressTitle={openProfile}
        renderRight={() => <CallButton />}
      />

      <View className="flex-1">
        <ChatScreen id={id} />
      </View>
    </>
  );
}
