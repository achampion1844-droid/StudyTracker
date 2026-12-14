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
  try {
    const response = await axios.get(`${API_URL}/api/chat/messages/`, {
      params: {
        conversation: conversationId,
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    console.log(error, "at getConversationMessages");
  }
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
    const response = await axios.get<GCConversation[]>(
      `${API_URL}/api/conversations/?otheruser=${otherUserId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    console.log(
      "look at this",
      response.data.filter((chat) => chat.is_group === false),
    );

    const DMChat = response.data.find((chat) => chat.is_group === false);
    console.log(DMChat);
    if (!DMChat) return undefined;
    if (response.data.length === 0) {
      return undefined;
    } else {
      return { id: DMChat.id, DmUsername: DMChat.title };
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

type otherPeople = {
  email: string;
  first_name: string;
  last_name: string;
  username: string;
  id: string;
};

interface GCConversation {
  id: number;
  title: string;
  is_group: boolean;
  created_at: string; // ISO 8601 datetime
  updated_at: string; // ISO 8601 datetime
  last_message: Message | null;
  members: GCConversationMember[];
}

interface Message {
  id: number;
  conversation: number;
  sender: User;
  text: string;
  created_at: string; // ISO 8601 datetime
  reply_to: number | null;
  is_replying: boolean;
}

interface GCConversationMember {
  id: number;
  conversation: number;
  user: User;
  joined_at: string; // ISO 8601 datetime
  last_read_at: string | null; // ISO 8601 datetime
  is_muted: boolean;
  is_archived: boolean;
}

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

function sameUserIds(a: number[], b: number[]): boolean {
  const setA = new Set(a);
  const setB = new Set(b);
  console.log("we have the sets");

  return setA.size === setB.size && [...setA].every((id) => setB.has(id));
}

function findExistingGroup(
  conversations: GCConversation[],
  userIdsToAdd: number[],
): GCConversation | undefined {
  return conversations.find((conversation) => {
    if (!conversation.is_group) return false;
    console.log("conversations are a group");

    const existingUserIds = conversation.members.map(
      (member) => member.user.id,
    );

    console.log("we have the arrays");

    return sameUserIds(existingUserIds, userIdsToAdd);
  });
}

export async function createGroupChat(
  newGroupChatPeopleList: unknown,
  token: string,
) {
  console.log("newGroupChatPeopleList", newGroupChatPeopleList);
  if (!Array.isArray(newGroupChatPeopleList)) {
    return false;
  }
  if (newGroupChatPeopleList.length <= 2) {
    console.log("needs more people");
    return false;
  }
  const title = newGroupChatPeopleList
    .map((item) => (item.username ? item.username : item.name))
    .join(", ");

  const newGroupChatIDsList: number[] = newGroupChatPeopleList.map(
    (user) => user.id,
  );

  try {
    console.log(newGroupChatPeopleList[0].id);
    const response = await axios.get<GCConversation[]>(
      `${API_URL}/api/conversations/?otheruser=${newGroupChatPeopleList[0].id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    response.data.forEach((conversation) => {
      console.log(`Users in "${conversation.title}":`);
      console.log(conversation.members.map((member) => member.user.id));
    });
    console.log(
      "********",
      newGroupChatPeopleList.map((user) => user.id),
    );
    const existingGroup = findExistingGroup(response.data, newGroupChatIDsList);
    if (existingGroup) return existingGroup;
    console.log("&&&&&&&&&&", newGroupChatPeopleList);
    const testingData = response.data.map((data) => [
      data.title,
      data.is_group,
    ]);
    console.log("_______________", testingData);

    try {
      const response = await axios.post(
        `${API_URL}/api/conversations/`,
        {
          title: title,
          is_group: true,
          last_message: null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const otherPeopleList: otherPeople[] = newGroupChatPeopleList.slice(
        0,
        -1,
      );
      const memberResponses = await Promise.all(
        otherPeopleList.map((person) =>
          axios.post(
            `${API_URL}/api/memberships/`,
            {
              conversation: response.data.id,
              user_id: person.id,
              last_read_at: null,
              is_muted: false,
              is_archived: false,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          ),
        ),
      );
      console.log(
        "Memberships created:",
        memberResponses.map((r) => r.data),
      );
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error("Status:", error.response?.status);
        console.error("Server error details:", error.response?.data);
      } else {
        console.error("Unexpected error:", error);
      }
    }

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.log("getChatInformation Status:", error.response?.status);
      console.log("Error data:", error.response?.data);
    }
  }
}

export interface Reply {
  created_at: string; // ISO 8601 timestamp, including timezone offset
  emoji: string;
  id: number;
  message: number;
  user: number;
}

export async function getReplies(token: string, ConversationID: string) {
  try {
    const { data } = await axios.get<Reply[]>(
      `${API_URL}/api/conversations/${ConversationID}/reactions/`,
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
