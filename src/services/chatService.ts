import axios from "axios";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

type ChatUser = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
};

type ConversationMember = {
  user: {
    id: number;
  };
};

type lastMessageType = {
  conversation: string;
  created_at: string;
  id: string;
  isReplying: string;
  replyTo: string | null;
  sender: {
    email: string;
    first_name: string;
    id: string;
    last_name: string;
    username: string;
  };
  text: string;
};

export type ConversationType = {
  id: number;
  is_group: boolean;
  title?: string;
  members: ConversationMember[];
  last_message: lastMessageType | null;
};

export async function getChatUsers(
  token: string,
  currentUserId: string | number,
) {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [usersResponse, conversationsResponse] = await Promise.all([
    axios.get<ChatUser[]>(`${API_URL}/api/chat/users/`, { headers }),
    axios.get<ConversationType[]>(`${API_URL}/api/conversations/`, { headers }),
  ]);

  const users = usersResponse.data;
  const conversations = conversationsResponse.data;

  return conversations.map((chat) => {
    const members = chat.members
      .filter((member) => String(member.user.id) !== String(currentUserId))
      .map((member) => users.find((user) => user.id === member.user.id))
      .filter((user): user is ChatUser => user !== undefined);

    const memberNames = members.map(
      (user) => `${user.first_name} ${user.last_name}`.trim() || user.username,
    );

    return {
      id: String(chat.id),

      is_group: chat.is_group,

      title: chat.is_group
        ? chat.title || memberNames.join(", ") || "Group Chat"
        : memberNames[0] || chat.title || "Unknown User",

      lastMessage: chat.last_message
        ? {
            _id: chat.last_message.id,
            text: chat.last_message.text,
            createdAt: chat.last_message.created_at,
            user: {
              name: chat.last_message.sender.username,
              _id: chat.last_message.sender.id,
            },
          }
        : undefined,
    };
  });
}

export async function startConversation(
  userId: number | string,
  token: string,
): Promise<{ id: number; created: boolean }> {
  const response = await axios.post(
    `${API_URL}/api/chat/start/`,
    {
      user_id: userId,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
}

export async function getConversationMessages(
  conversationId: string,
  token: string,
) {
  const response = await axios.get(`${API_URL}/api/chat/messages/`, {
    params: {
      conversation: conversationId,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function postConversationMessages(
  conversationId: string,
  token: string,
  message: string,
  reply: null | string,
) {
  const maxRetries = 3;

  for (let attempt = 0; ; attempt++) {
    try {
      const response = await axios.post(
        `${API_URL}/api/chat/messages/`,
        {
          conversation: conversationId,
          text: message,
          reply_to: reply,
        },
        {
          params: { conversation: conversationId },
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      return response.data;
    } catch (error) {
      if (!axios.isAxiosError(error)) throw error;

      const status = error.response?.status;
      const shouldRetry =
        status === 400 || (status !== undefined && status >= 500);

      if (!shouldRetry || attempt >= maxRetries) {
        throw error;
      }

      // Exponential backoff: 500 ms, 1 s, 2 s
      await sleep(500 * 2 ** attempt);
    }
  }
}

// export async function postConversationMessages(
//   conversationId: string,
//   token: string,
//   message: string,
//   reply: null | string,
// ) {
//   try {
//     const response = await axios.post(
//       `${API_URL}/api/chat/messages/`,
//       {
//         conversation: conversationId,
//         text: message,
//         reply_to: reply,
//       },
//       {
//         params: {
//           conversation: conversationId,
//         },
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       },
//     );
//     console.log(response.data);

//     return response.data;
//   } catch (error) {
//     if (axios.isAxiosError(error)) {
//       if (error.response?.status === 400) {
//         try {
//           const response = await axios.post(
//             `${API_URL}/api/chat/messages/`,
//             {
//               conversation: conversationId,
//               text: message,
//               reply_to: reply,
//             },
//             {
//               params: {
//                 conversation: conversationId,
//               },
//               headers: {
//                 Authorization: `Bearer ${token}`,
//               },
//             },
//           );
//           console.log(response.data);

//           return response.data;
//         } catch (error) {
//           console.log("addNewAssignment Status:", error.response?.status);
//           console.log("Error data:", error.response?.data);
//         }
//       } else {
//         console.log("addNewAssignment Status:", error.response?.status);
//         console.log("Error data:", error.response?.data);
//       }
//     }
//   }
// }

export async function findConversationOrCreateNewOne(
  otherUserId: string,
  token: string,
) {
  try {
    const response = await axios.get(
      `${API_URL}/api/conversations/?otheruser=${otherUserId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (response.data.length === 0) {
      return undefined;
    } else {
      return { id: response.data[0].id, DmUsername: response.data[0].titl };
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("addNewAssignment Status:", error.response?.status);
      console.log("Error data:", error.response?.data);
    }
  }
}

export interface UserSummary {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
}

export interface ConversationMessage {
  id: number;
  conversation: number;
  created_at: string; // ISO 8601 datetime with timezone
  is_replying: boolean;
  reply_to: number | null; // Adjust if the API returns a nested object instead
  sender: UserSummary;
  text: string;
}

export interface GroupConversationMember {
  id: number;
  conversation: number;
  is_archived: boolean;
  is_muted: boolean;
  joined_at: string; // ISO 8601 datetime with timezone
  last_read_at: string | null;
  user: UserSummary[];
}

export interface Conversation {
  id: number;
  created_at: string;
  updated_at: string;
  is_group: boolean;
  last_message: ConversationMessage | null;
  members: GroupConversationMember[];
  title: string;
}

export async function getChatInformation(
  token: string,
  conversationID: string,
) {
  try {
    // const { data } = await axios.get<Conversation>(
    //   `${API_URL}/api/conversations/${conversationID}`,
    //   {
    //     headers: {
    //       Authorization: `Bearer ${token}`,
    //     },
    //   },
    // );
    // return data;

    const { data } = await axios.get<Conversation>(
      `${API_URL}/api/conversations/${conversationID}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    return data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("getChatInformation Status:", error.response?.status);
      console.log("Error data:", error.response?.data);
    }
  }
}

type ChatListUser = {
  _id: string | number;
  name?: string;
};

type ConversationResponse = {
  conversation: number;
  id: number;
  is_archived: boolean;
  is_muted: boolean;
  joined_at: string; // ISO 8601 timestamp
  last_read_at: string | null; // ISO 8601 timestamp or null
  user: {
    email: string;
    first_name: string;
    id: number;
    last_name: string;
    username: string;
  };
};

export async function deleteUserLinkToChat(
  token: string,
  ConversationId: number,
  me: ChatListUser,
) {
  try {
    const { data } = await axios.get<Conversation>(
      `${API_URL}/api/conversations/${ConversationId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!data) return false;
    const meChatInfo: ConversationResponse = data.members.find(
      (member) => member.user.id === me._id,
    );

    // console.log("data", data);
    console.log(meChatInfo.id);
    if (!data.is_group) {
      //
      const notMeChatInfo: ConversationResponse = data.members.find(
        (member) => member.user.id !== me._id,
      );
      console.log("username", notMeChatInfo.user.username);
      console.log("convo id", ConversationId);
      await axios.patch(
        `${API_URL}/api/conversations/${ConversationId}/`,
        {
          title: meChatInfo.user.username,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
    }
    console.log("did it get to here");

    await axios.delete(`${API_URL}/api/memberships/${meChatInfo.id}/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(meChatInfo);
    console.log("has to have gotten to here");
    console.log("hopefully deleted correctly");
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("getChatInformation Status:", error.response?.status);
      console.log("Error data:", error.response?.data);
    }
  }
}

type Person = {
  id: string;
  username: string;
  name?: string;
  avatarUrl?: string | null;
  firstName?: string;
  email?: string;
};

export async function createGroupChat(
  newGroupChatPeopleList: unknown,
  token: string,
) {
  if (!Array.isArray(newGroupChatPeopleList)) {
    return false;
  }
  if (newGroupChatPeopleList.length <= 1) {
    console.log("needs more people");
    return false;
  }
  const title = newGroupChatPeopleList
    .map((item) => (item.username ? item.username : item.name))
    .join(", ");
  try {
    const response = await axios.post(
      `${API_URL}/api/conversations/`,
      {
        title: title,
        is_group: true,
        last_message: {
          conversation: null,
          text: "",
          reply_to: null,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    console.log(response.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("getChatInformation Status:", error.response?.status);
      console.log("Error data:", error.response?.data);
    }
  }
}
