import { View, Text, Modal, Pressable, Alert } from "react-native";
import { useLocalSearchParams, router } from "expo-router";

import ChatScreen from "../../../components/ChatScreen";
import { ChatHeader, ChatListItem } from "@kesha-antonov/react-native-chat";
import { useEffect, useState } from "react";
import { Conversation, getChatInformation } from "@/services/chatService";
import { getAccessToken } from "../../../UserInfo/userAuth";

export default function ConversationPage() {
  const { id, DmUsername } = useLocalSearchParams<{
    id: string;
    DmUsername: string;
  }>();

  const isOnline = true;
  const typingUsers = [{ _id: "anna", name: "Anna" }];
  const [userInfoModal, setUserInfoModal] = useState<boolean>(false);
  const [chatInformationDetails, setChatInformationDetails] =
    useState<Conversation>();
  function openProfile() {
    setUserInfoModal(!userInfoModal);
  }

  useEffect(() => {
    async function getChatUserDetails() {
      const token = await getAccessToken();

      if (!token) {
        Alert.alert("Error", "You are not logged in.");
        return;
      }
      console.log("id", id);
      const TryChatInformationDetails: Conversation | undefined =
        await getChatInformation(token, id);
      if (TryChatInformationDetails) {
        setChatInformationDetails(TryChatInformationDetails);
      }
      console.log(
        "TryChatInformationDetails",
        TryChatInformationDetails?.title,
      );
    }
    getChatUserDetails();
  }, []);

  const CallButton = () => <Text>📞</Text>;

  // need to get the chat header correct
  return (
    <>
      <ChatHeader
        title={
          chatInformationDetails?.title
            ? chatInformationDetails?.title
            : DmUsername
        }
        subtitle={isOnline ? "online" : "last seen recently"}
        isSubtitleActive={isOnline}
        typingUsers={typingUsers}
        avatar={{ id: id }}
        onBack={() => router.back()}
        onPressTitle={openProfile}
        renderRight={() => <CallButton />}
      />

      {chatInformationDetails?.is_group ? (
        <Modal
          animationType="slide"
          transparent
          visible={userInfoModal}
          onRequestClose={() => setUserInfoModal(false)}
        >
          <View className="flex-1 justify-end bg-black/50">
            {/* Tap the dimmed area to dismiss */}
            <Pressable
              className="flex-1"
              onPress={() => setUserInfoModal(false)}
            />

            <View className="rounded-t-3xl bg-white px-6 pb-10 pt-4">
              {/* Handle */}
              <View className="mb-6 h-1.5 w-12 self-center rounded-full bg-gray-300" />

              <View className="mb-6 items-center">
                <View className="mb-3 h-20 w-20 items-center justify-center rounded-full bg-indigo-100">
                  <Text className="text-3xl font-semibold text-indigo-700">
                    {String(DmUsername ?? "?")
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                </View>

                <Text className="text-xl font-bold text-gray-900">
                  {chatInformationDetails.title}
                </Text>

                <Text className="mt-1 text-sm text-green-600">
                  {isOnline ? "Online" : "Last seen recently"}
                </Text>
              </View>

              <View className="mb-6 rounded-2xl bg-gray-50 p-4">
                <Text className="text-xs font-medium uppercase text-gray-500">
                  Users
                </Text>
                <Text className="mt-2 text-base text-gray-800">
                  {chatInformationDetails.members.map((member) => (
                    <Text key={member.id}>
                      {member.user.username} {"\n"}
                    </Text>
                  ))}
                </Text>
              </View>

              <View className="mb-6 rounded-2xl bg-gray-50 p-4">
                <Text className="text-xs font-medium uppercase text-gray-500">
                  Contacts
                </Text>
                <Text className="mt-2 text-base text-gray-800">
                  Phone Number - Email
                </Text>
              </View>

              <Pressable
                className="items-center rounded-xl bg-gray-100 py-3"
                onPress={() => setUserInfoModal(false)}
              >
                <Text className="font-semibold text-gray-800">Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : (
        <Modal
          animationType="slide"
          transparent
          visible={userInfoModal}
          onRequestClose={() => setUserInfoModal(false)}
        >
          <View className="flex-1 justify-end bg-black/50">
            {/* Tap the dimmed area to dismiss */}
            <Pressable
              className="flex-1"
              onPress={() => setUserInfoModal(false)}
            />

            <View className="rounded-t-3xl bg-white px-6 pb-10 pt-4">
              {/* Handle */}
              <View className="mb-6 h-1.5 w-12 self-center rounded-full bg-gray-300" />

              <View className="mb-6 items-center">
                <View className="mb-3 h-20 w-20 items-center justify-center rounded-full bg-indigo-100">
                  <Text className="text-3xl font-semibold text-indigo-700">
                    {String(DmUsername ?? "?")
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                </View>

                <Text className="text-xl font-bold text-gray-900">
                  {DmUsername}
                </Text>

                <Text className="mt-1 text-sm text-green-600">
                  {isOnline ? "Online" : "Last seen recently"}
                </Text>
              </View>

              <View className="mb-6 rounded-2xl bg-gray-50 p-4">
                <Text className="text-xs font-medium uppercase text-gray-500">
                  About
                </Text>
                <Text className="mt-2 text-base text-gray-800">
                  Add profile information here.
                </Text>
              </View>

              <View className="mb-6 rounded-2xl bg-gray-50 p-4">
                <Text className="text-xs font-medium uppercase text-gray-500">
                  Contacts
                </Text>
                <Text className="mt-2 text-base text-gray-800">
                  Phone Number - Email
                </Text>
              </View>

              <Pressable
                className="items-center rounded-xl bg-gray-100 py-3"
                onPress={() => setUserInfoModal(false)}
              >
                <Text className="font-semibold text-gray-800">Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      )}

      <View className="flex-1">
        <ChatScreen id={id} />
      </View>
    </>
  );
}
