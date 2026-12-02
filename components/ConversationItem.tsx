// import { View, Text, TouchableOpacity } from 'react-native';
// import { router } from 'expo-router';

// type Conversation = {
//   id: string;
//   name: string;
//   lastMessage: string;
//   time: string;
//   unreadCount: number;
// };

// export default function ConversationItem({conversation,}: {conversation: Conversation;}) {
//   return (
//     <TouchableOpacity
//       className="flex-row items-center border-b border-gray-200 px-4 py-4"
//       onPress={() =>
//         router.push({
//           pathname: '/conversation/[id]',
//           params: { id: conversation.id },
//         })
//       }
//     >
//       <View className="h-14 w-14 items-center justify-center rounded-full bg-indigo-100">
//         <Text className="text-xl font-bold text-indigo-700">
//           {conversation.name.charAt(0)}
//         </Text>
//       </View>

//       <View className="ml-4 flex-1">
//         <View className="flex-row items-center justify-between">
//           <Text className="text-lg font-semibold text-gray-900">
//             {conversation.name}
//           </Text>

//           <Text className="text-xs text-gray-500">
//             {conversation.time}
//           </Text>
//         </View>

//         <View className="mt-1 flex-row items-center justify-between">
//           <Text
//             className="flex-1 text-sm text-gray-500"
//             numberOfLines={1}
//           >
//             {conversation.lastMessage}
//           </Text>

//           {conversation.unreadCount > 0 && (
//             <View className="ml-3 h-6 w-6 items-center justify-center rounded-full bg-indigo-600">
//               <Text className="text-xs font-bold text-white">
//                 {conversation.unreadCount}
//               </Text>
//             </View>
//           )}
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// }