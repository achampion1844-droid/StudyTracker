import axios from "axios";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

type ChatUser = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
};

type ConversationMember = {
  user: number;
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
type ConversationType = {
  id: number;
  is_group: boolean;
  members: ConversationMember[];
  last_message: lastMessageType;
};

export async function getChatUsers(token: string) {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [usersResponse, conversationsResponse] = await Promise.all([
    axios.get<ChatUser[]>(`${API_URL}/api/chat/users/`, { headers }),
    axios.get<ConversationType[]>(`${API_URL}/api/conversations/`, {
      headers,
    }),
  ]);

  return usersResponse.data.map((user) => {
    const conversation = conversationsResponse.data.find((chat) =>
      // !chat.is_group &&
      chat.members.some((member) => member.user === user.id),
    );
    console.log("********************", conversation);
    console.log("conversation", conversation?.last_message.created_at);
    // console.log("@@@@@@@@@@@@@@@@@@", {
    //   ...user,
    //   chatId: conversation?.id ?? null,
    //   lastMessage: {
    //     _id: conversation?.last_message.id,
    //     text: conversation?.last_message.text,
    //     createdAt: conversation?.last_message.created_at,
    //     user: {
    //       name: conversation?.last_message.sender.username,
    //       _id: conversation?.last_message.sender.id,
    //     },
    //   },
    // });
    return {
      ...user,
      chatId: conversation?.id ?? null,
      lastMessage: {
        _id: conversation?.last_message.id,
        text: conversation?.last_message.text,
        createdAt: conversation?.last_message.created_at,
        user: {
          name: conversation?.last_message.sender.username,
          _id: conversation?.last_message.sender.id,
        },
      },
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
