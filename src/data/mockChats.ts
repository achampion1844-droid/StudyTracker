import { ChatListItem, IMessage } from "@kesha-antonov/react-native-chat";

const currentUser = {
  _id: 1,
  name: 'You',
};

const otherUser = {
  _id: 2,
  name: 'John',
};


export function getChatsMessages(chatID:string): IMessage[] {
    const currentChatsMessages = [
        {
            ChatID: '1',
            Messages: [
                {
                _id: 3,
                text: 'Hey! How is your studying going?',
                createdAt: new Date(),
                user: otherUser,
                },
                {
                _id: 2,
                text: 'Pretty good! What about you?',
                createdAt: new Date(Date.now() - 60000),
                user: currentUser,
                },
                {
                _id: 1,
                text: 'Hello John!',
                createdAt: new Date(Date.now() - 120000),
                user: currentUser,
                },
            ]
        },

        {
            ChatID: '2',
            Messages: [
                {
                _id: 3,
                text: 'Hey, this is how I did problem 7?',
                createdAt: new Date(),
                user: otherUser,
                },
                {
                _id: 2,
                text: 'how did you feel about the test?',
                createdAt: new Date(Date.now() - 60000),
                user: currentUser,
                },
                {
                _id: 1,
                text: 'Hello Austin!',
                createdAt: new Date(Date.now() - 120000),
                user: otherUser,
                },
            ]
        },

        {
            ChatID: '3',
            Messages: [
                {
                _id: 3,
                text: 'This is a fun class?',
                createdAt: new Date(),
                user: otherUser,
                },
                {
                _id: 2,
                text: 'Pretty good! What about you?',
                createdAt: new Date(Date.now() - 60000),
                user: currentUser,
                },
                {
                _id: 1,
                text: 'Hi there!',
                createdAt: new Date(Date.now() - 120000),
                user: currentUser,
                },
                {
                    _id: 'text-1',
                    text: 'Long-press this message to try the reaction picker.',
                    createdAt: new Date(Date.now() - 60_000),
                    user: otherUser,
                    reactions: [],
                },
                {
                    _id: 'video-1',
                    text: '',
                    video: 'https://your-host.example/sample-video.mp4',
                    createdAt: new Date(Date.now() - 120_000),
                    user: otherUser,
                },
                {
                    _id: 'audio-1',
                    text: '',
                    audio: 'https://your-host.example/sample-audio.m4a',
                    duration: 8,
                    createdAt: new Date(Date.now() - 180_000),
                    user: otherUser,
                },
            ]
        },

        {
            ChatID: '4',
            Messages: [
                {
                _id: 3,
                text: 'Hey, this is how I did problem 7?',
                createdAt: new Date(),
                user: otherUser,
                },
                {
                _id: 2,
                text: 'how did you feel about the test?',
                createdAt: new Date(Date.now() - 60000),
                user: currentUser,
                },
                {
                _id: 1,
                text: 'Hello Austin!',
                createdAt: new Date(Date.now() - 120000),
                user: otherUser,
                },
                {
                    _id: 'text-1',
                    text: 'Long-press this message to try the reaction picker.',
                    createdAt: new Date(Date.now() - 60_000),
                    user: otherUser,
                    reactions: [],
                },
                {
                    _id: 'video-1',
                    text: '',
                    video: 'https://your-host.example/sample-video.mp4',
                    createdAt: new Date(Date.now() - 120_000),
                    user: otherUser,
                },
                {
                    _id: 'audio-1',
                    text: '',
                    audio: 'https://your-host.example/sample-audio.m4a',
                    duration: 8,
                    createdAt: new Date(Date.now() - 180_000),
                    user: otherUser,
                },
            ]
        },

        {
            ChatID: '5',
            Messages: [
                {
                _id: 3,
                text: 'Hey, this is how I did problem 7?',
                createdAt: new Date(),
                user: otherUser,
                },
                {
                _id: 2,
                text: 'how did you feel about the test?',
                createdAt: new Date(Date.now() - 60000),
                user: currentUser,
                },
                {
                _id: 1,
                text: 'Hello Austin!',
                createdAt: new Date(Date.now() - 120000),
                user: otherUser,
                },
                {
                    _id: 'text-1',
                    text: 'Long-press this message to try the reaction picker.',
                    createdAt: new Date(Date.now() - 60_000),
                    user: otherUser,
                    reactions: [],
                },
                {
                    _id: 'video-1',
                    text: '',
                    video: 'https://your-host.example/sample-video.mp4',
                    createdAt: new Date(Date.now() - 120_000),
                    user: otherUser,
                },
                {
                    _id: 'audio-1',
                    text: '',
                    audio: 'https://your-host.example/sample-audio.m4a',
                    duration: 8,
                    createdAt: new Date(Date.now() - 180_000),
                    user: otherUser,
                },
            ]
        },
    ]

    return currentChatsMessages.find(messages => messages.ChatID == chatID)?.Messages || 
    [
    {
      _id: 3,
      text: 'Hey! How is your studying going?',
      createdAt: new Date(),
      user: otherUser,
    },
    {
      _id: 2,
      text: 'Pretty good! What about you?',
      createdAt: new Date(Date.now() - 60000),
      user: currentUser,
    },
    {
      _id: 1,
      text: 'Hello John!',
      createdAt: new Date(Date.now() - 120000),
      user: currentUser,
    },
    {
        _id: 'text-1',
        text: 'Long-press this message to try the reaction picker.',
        createdAt: new Date(Date.now() - 60_000),
        user: otherUser,
        reactions: [],
    },
    {
        _id: 'video-1',
        text: '',
        video: 'https://your-host.example/sample-video.mp4',
        createdAt: new Date(Date.now() - 120_000),
        user: otherUser,
    },
    {
        _id: 'audio-1',
        text: '',
        audio: 'https://your-host.example/sample-audio.m4a',
        duration: 8,
        createdAt: new Date(Date.now() - 180_000),
        user: otherUser,
    },
    ]
}


export function getOtherMessagingUsers():ChatListItem[] {
    const startingChats = [
        {
            id: '1',
            title: 'Alex Morgan',
            kind: 'private' as const,
            lastMessage: {
                _id: 19,
                text: 'See you Tomorrow!',
                createdAt: new Date(),
                user: otherUser,
                },
            unreadCount: 2,
            isPinned: true,
            isArchived: false,
        },
        {
            id: '2',
            title: 'Weekend Plans',
            kind: 'group' as const,
            lastMessage: {
                _id: 12,
                text: 'Sat works for me?',
                createdAt: new Date(),
                user: otherUser,
                },
            unreadCount: 0,
            isPinned: false,
            isArchived: false,
        },
        {
            id: '3',
            title: 'Sam Lee',
            kind: 'private' as const,
            lastMessage: {
                _id: 20,
                text: 'Thank you so much!',
                createdAt: new Date(),
                user: otherUser,
                },
            unreadCount: 0,
            isPinned: false,
            isArchived: true,
        },
        {
            id: '4',
            title: 'Robert Frost',
            kind: 'private' as const,
            lastMessage: {
                _id: 22,
                text: 'Good to hear from you man',
                createdAt: new Date(),
                user: otherUser,
                },
            unreadCount: 10,
            isPinned: false,
            isArchived: false,
        },
        {
            id: '5',
            title: 'James Cook',
            kind: 'private' as const,
            lastMessage: {
                _id: 30,
                text: 'how did you feel about the test?',
                createdAt: new Date(),
                user: otherUser,
                },
            unreadCount: 30,
            isPinned: true,
            isArchived: false,
        }
    ]

    return startingChats
}





// export const chats: ChatListItem[] = [ // Creates sample conversations to show in the inbox.
//   { // Starts the first conversation.
//     id: 1, // Gives the conversation a unique ID.
//     title: 'Alex', // Sets the name shown in the inbox.
//     kind: 'private', // Marks this as a one-to-one conversation.
//     lastMessage: { _id: 'message-1', text: 'Hi!', createdAt: new Date(), user: { _id: 'alex', name: 'Alex' } }, // Supplies the message preview.
//     unreadCount: 2, // Shows the number of unread messages.
//   }, // Ends the first conversation.
//   { // Starts the second conversation.
//     id: 2, // Gives this conversation a unique ID.
//     title: 'Family', // Sets the group name shown in the inbox.
//     kind: 'group', // Marks this as a group conversation.
//     lastMessage: { _id: 'message-2', text: 'Dinner at 7?', createdAt: new Date(), user: { _id: 'sam', name: 'Sam' } }, // Supplies the latest-message preview.
//     unreadCount: 0, // Shows that there are no unread messages.
//   }, // Ends the second conversation.
// ]


export const conversations = [
  {
    id: '1',
    name: 'John',
    lastMessage: 'Hey! How is your studying going?',
    time: '10:30 AM',
    unreadCount: 5,
  },
  {
    id: '2',
    name: 'Sarah',
    lastMessage: 'See you tomorrow!',
    time: '9:15 AM',
    unreadCount: 0,
  },
  {
    id: '3',
    name: 'Alex',
    lastMessage: 'Thanks for the notes!',
    time: 'Yesterday',
    unreadCount: 1,
  },
];



// <Chat /> Renders the messages and composer for one conversation.
// <ChatList /> Renders a list of conversations.
// useChatList(initialChats) Helps manage chat-list data locally.
// useChatMessages({ initialMessages, user }) Helps manage message state for a chat.
// ChatAvatar Renders a user avatar.
// hatContext / useChatContext useChatContext	Lets custom components access chat-related context.
// TypingStatus 	Displays a typing/recording/sending status.

// User _id, name, optional avatar
// IMessage _id, text, createdAt, user IMessage also supports optional fields such as image, video, audio, duration, system, sent, received, pending, and isFailed
// ChatListItem id, title; optional avatar, kind, lastMessage, unreadCount, isPinned, isMuted, isArchived, isOnline, typingUsers, typingAction, draft
// Reply Reply data used by quick replies
// QuickReplies Quick-reply options and configuration
// Reactions Reaction data and configuration