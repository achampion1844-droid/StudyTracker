import { View, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import ChatScreen from '../../../components/ChatScreen';
import { conversations, getChatsMessages } from '../../data/mockChats';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatHeader } from '@kesha-antonov/react-native-chat';

export default function ConversationPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  console.log("____________________", id)
    const isOnline = true
    const typingUsers = [{ _id: 'anna', name: 'Anna' }]
    const openProfile = () => console.log('Open profile:', id)
    const CallButton = () => <Text>Call</Text>
  

    const conversation = getChatsMessages(String(id))

  if (!conversation) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text>Conversation not found</Text>
      </View>
    );
  }

  return (
    <>
        <ChatHeader
            title='Anna Petrova'
            subtitle={isOnline ? 'online' : 'last seen recently'}
            isSubtitleActive={isOnline}
            typingUsers={typingUsers}
            avatar={{ id: id}}
            onBack={() => router.back()}
            onPressTitle={openProfile}
            renderRight={() => <CallButton />}
        />

        <View className="flex-1">
            <ChatScreen id={id}/>
        </View>
    </>
  );
}