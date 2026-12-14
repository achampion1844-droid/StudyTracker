const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function connectChatSocket(
  conversationId: string | number,
  token: string,
) {
  const wsUrl = API_URL!.replace(/^http/, "ws").replace(/\/$/, "");

  const socket = new (WebSocket as any)(
    `${wsUrl}/ws/chat/${conversationId}/`,
    [],
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  ) as WebSocket;

  return socket;
}
