import { View, Text, FlatList } from 'react-native';
import {getOtherMessagingUsers } from '../../data/mockChats';
// import ConversationItem from '../../../components/ConversationItem';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatList, useChatList, type ChatListItem } from '@kesha-antonov/react-native-chat';
import { router } from 'expo-router';
import { useState } from 'react';

export default function ChatPage() {
    const list = useChatList(getOtherMessagingUsers())
    console.log('list', list)
    const [isArchiveOpen, setIsArchiveOpen] = useState(false)
    const me = { _id: 'me', name: 'Taylor' }
  
  
    return (
        <ChatList
            chats={list.chats}
            user={me}
            isArchiveOpen={isArchiveOpen}
            onArchiveOpenChange={setIsArchiveOpen}
            onPressNewChat={() => console.log('How did I do that')}
            onPressChat={(chat) => {
                console.log(chat)
                router.push({
                    pathname: '/conversation/[id]',
                    params: { id: chat.id },
                })
                }}
            {...list.handlers}
            onArchiveChats={(selected, archived) => {
                const selectedIds = new Set(selected.map((chat) => chat.id))

                list.setChats((current) =>
                current.map((chat) =>
                    selectedIds.has(chat.id)
                    ? { ...chat, isArchived: archived }
                    : chat
                )
                )
            }}
            onPinChats={(selected, pinned) => {
                const selectedIds = new Set(selected.map((chat) => chat.id))

                list.setChats((current) =>
                current.map((chat) =>
                    selectedIds.has(chat.id)
                    ? { ...chat, isPinned: pinned }
                    : chat
                )
                )
            }}
            onMuteChats={(selected, muted) => {
                const selectedIds = new Set(selected.map((chat) => chat.id))

                list.setChats((current) =>
                current.map((chat) =>
                    selectedIds.has(chat.id)
                    ? { ...chat, isMuted: muted }
                    : chat
                )
                )
            }}
            onDeleteChats={(selected) => {
                const selectedIds = new Set(selected.map((chat) => chat.id))

                list.setChats((current) =>
                current.filter((chat) => !selectedIds.has(chat.id))
                )
            }}
            onReorderPinnedChats={(orderedIds) => {
                const positions = new Map(orderedIds.map((id, index) => [id, index]))

                list.setChats((current) =>
                [...current].sort((a, b) => {
                    if (!a.isPinned && !b.isPinned) return 0
                    if (!a.isPinned) return 1
                    if (!b.isPinned) return -1
                    return (positions.get(a.id) ?? 0) - (positions.get(b.id) ?? 0)
                })
                )
            }}
        />
  );
}
