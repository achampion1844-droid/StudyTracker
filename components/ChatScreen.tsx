import { useCallback, useState } from 'react'
import { Chat, IMessage } from '@kesha-antonov/react-native-chat'
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getChatsMessages } from '@/data/mockChats';

const currentUser = {
  _id: 1,
  name: 'You',
};

const otherUser = {
  _id: 2,
  name: 'John',
};

export default function ChatScreen({id}: {id:string}) {
    console.log('______________________________', id)
    const [messages, setMessages] = useState<IMessage[]>(getChatsMessages(String(id)))
    console.log('read this', getChatsMessages(String(5)))

    const onSend = useCallback((newMessages: IMessage[] = []) => {
        setMessages(previousMessages =>
            Chat.append(previousMessages, newMessages)
        );
    }, []);

  return (
    <SafeAreaView className='flex-1'>
      <Chat
        messages={messages}
        onSend={onSend}
        user={currentUser}
        reactions={{
          onReactionPress: (message, emoji) => {
            setMessages((previous) =>
              Chat.toggleReaction(previous, message._id, emoji, currentUser._id)
            )
          },
        }}
        reply={{
            swipe: {
            isEnabled: true,
            direction: 'left',
            },
        }}
      />
    </SafeAreaView>
  );
}
