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

type ConversationType = {
  id: number;
  is_group: boolean;
  members: ConversationMember[];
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
    const conversation = conversationsResponse.data.find(
      (chat) =>
        !chat.is_group &&
        chat.members.some((member) => member.user === user.id),
    );

    return {
      ...user,
      chatId: conversation?.id ?? null,
    };
  });
}

export async function startConversation(
  userId: number,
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

export async function postConversationMessages(
  conversationId: string,
  token: string,
  message: string,
  reply: null | string,
) {
  try {
    const response = await axios.post(
      `${API_URL}/api/chat/messages/`,
      {
        conversation: conversationId,
        text: message,
        reply_to: reply,
      },
      {
        params: {
          conversation: conversationId,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    console.log(response.data);

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("addNewAssignment Status:", error.response?.status);
      console.log("Error data:", error.response?.data);
    }
  }
}
