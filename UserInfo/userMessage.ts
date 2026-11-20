import { ImageSourcePropType } from "react-native"
import { getAccessToken } from "./userAuth"
import axios from "axios"


export type userMessageSummaryType = {
    username: string,
    userids: string[]
    lastMessage: string,
    timeSinceLastMessage: string
    userPhoto: ImageSourcePropType | null
    isSeen: boolean
    ChatId: string
}

export type MessageType = {
    creatorID: string
    message: string
    date: string
    chatID: string
    messageID: string
}
export type getIndividualMessagesType = {
    isDM: boolean
    UsersID?: string[],
    chatID: string
    messages: MessageType[]
}

export type UserTypeAPI = {
    date_joined: string
    email: string
    username: string
    id: string
}

export type getChatMembershipTypeAPI = {
    chat_id: string
    created_at: string
    is_dm: boolean
    members: UserTypeAPI[]
    name: string
}


export async function getUserMessagePageSummaryInfoApi(id:string):Promise<userMessageSummaryType[] | false> {  //userMessageSummaryType[] | false

    const accessToken = await getAccessToken()
    if (!accessToken) return false
    
    try {
        

        const ChatResponse = await axios.get<getChatMembershipTypeAPI[]>(`${process.env.EXPO_PUBLIC_API_URL}/api/Chat/`, {
            headers: {
                "ngrok-skip-browser-warning": "true",
                "Authorization": `Bearer ${accessToken}`
            }
        })
        if (!ChatResponse.data) return false
        return ChatResponse.data.map(data => (
            {
                username: data.members.find(item => item.id !== id)?.username || 'unknown', //this needs to be modified so that it ensures that the length is only 2
                userids: data.members.map(member => member.id),
                lastMessage: 'hello',
                timeSinceLastMessage: '1 Hour',
                userPhoto: null,
                isSeen: false,
                ChatId: data.chat_id,
            }
        ))
        
    
    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.log('Status:', error.response?.status)
            console.log('Error data:', error.response?.data)
        } else {
            console.log('Unexpected error:', error)
        }
        console.log('error at getUserStudyItems')
        return false
    }

}





export type singleMessageTypeAPI = {
    chat:string
    created_at: string
    creator: string
    message_id: string
    text: string
}

export type getIndividualMessagesTypeAPI = {
    next: unknown
    previous: unknown
    results: singleMessageTypeAPI[]
}

export async function getIndividualMessagesApi(ChatId:string):Promise<getIndividualMessagesType | false> {  

    const accessToken = await getAccessToken()
    if (!accessToken) {
        return false
    }
    
    try {
        const {data} = await axios.get<getIndividualMessagesTypeAPI>(`${process.env.EXPO_PUBLIC_API_URL}/api/Message/`, 
            {
                params: {
                    'chat_id': ChatId,
                    'chat': ChatId,
                    'text': '',
                },
                headers: {
                    "ngrok-skip-browser-warning": "true",
                    "Authorization": `Bearer ${accessToken}`
            }
        })
        
        console.log('data to look at', data)
        return {
            isDM: true,
            chatID: data.results[0].chat,
            messages: data.results.map(item => (
                {
                    creatorID: item.creator,
                    message: item.text,
                    date: item.created_at,
                    chatID: item.chat,
                    messageID: item.message_id,
                }
            ))
        }
        

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.log('Status:', error.response?.status)
            console.log('Error data:', error.response?.data)
        } else {
            console.log('Unexpected error:', error)
        }
        console.log('error at getIndividualMessagesApi')
        return false
    }
}





export async function postIndividualMessagesApi(ChatId:string, newMessage:string) {  

    const accessToken = await getAccessToken()
    if (!accessToken) {
        return false
    }
    
    try {
        const {data} = await axios.post<getIndividualMessagesTypeAPI>(`${process.env.EXPO_PUBLIC_API_URL}/api/Message/`, 
            {
                'chat_id': ChatId,
                'chat': ChatId,
                'text': newMessage,
            },
            {
                headers: {
                    "ngrok-skip-browser-warning": "true",
                    "Authorization": `Bearer ${accessToken}`
            }
        })
        
        console.log('data to look at', data)
        // return {
        //     isDM: true,
        //     chatID: data.results[0].chat,
        //     messages: data.results.map(item => (
        //         {
        //             creatorID: item.creator,
        //             message: item.text,
        //             date: item.created_at,
        //             chatID: item.chat,
        //             messageID: item.message_id,
        //         }
        //     ))
        // }
        

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.log('Status:', error.response?.status)
            console.log('Error data:', error.response?.data)
        } else {
            console.log('Unexpected error:', error)
        }
        console.log('error at getIndividualMessagesApi')
        return false
    }
}


export type personToMessageAPIType = {
    email: string
    first_name: string
    id: string
    last_name: string
    username: string
}

export type personToMessageType = {
    email: string
    firstName: string
    id: string
    lastName: string
    username: string
}


export async function getNewPersonOrContacts(messageSearchInputValue:string): Promise<personToMessageType[] | false> {  

    const accessToken = await getAccessToken()
    if (!accessToken) {
        return false
    }
    
    try {
        const {data} = await axios.get<personToMessageAPIType[]>(`${process.env.EXPO_PUBLIC_API_URL}/api/Users/?q=${messageSearchInputValue}`, 
            {
                headers: {
                    "ngrok-skip-browser-warning": "true",
                    "Authorization": `Bearer ${accessToken}`
            }
        })
        
        console.log('data to look at', data)
        
        return data.map(data => (
            {email: data.email,
            firstName: data.first_name,
            id: data.id,
            lastName: data.last_name,
            username: data.username}
        ))

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.log('Status:', error.response?.status)
            console.log('Error data:', error.response?.data)
        } else {
            console.log('Unexpected error:', error)
        }
        console.log('error at getIndividualMessagesApi')
        return false
    }
}




export async function createNewChat(userID:string, newMessageUsersData:personToMessageType[], newMessage:string): Promise<false | string> {  
    try {
        const accessToken = await getAccessToken()
        if (!accessToken) {
            return false
        }

        const otherUsers = newMessageUsersData.filter(
            (item) => item.id !== userID
        )

        const otherUserIDs = new Set(
            otherUsers
            .map((item) => String(item.id))
            .filter((id) => id !== String(userID))
        );

        const createChatResponse = await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/api/Chat/`, 
            {
                "is_dm": false, //change this in the future
                "name": "New Chat"
            },
            {
                headers: {
                    "ngrok-skip-browser-warning": "true",
                    "Authorization": `Bearer ${accessToken}`
            }
        })
        const newChatID:string = createChatResponse.data["chat_id"]


        for (const id of otherUserIDs) {
            const AddOtherUsersResponse = await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/api/ChatMembership/`, 
                {
                    "chat": newChatID,
                    "user": id
                },
                {
                    headers: {
                        "ngrok-skip-browser-warning": "true",
                        "Authorization": `Bearer ${accessToken}`
                }
            })
        }


        const newMessageResponse = await axios.post<getIndividualMessagesTypeAPI>(`${process.env.EXPO_PUBLIC_API_URL}/api/Message/`, 
            {
                'chat_id': newChatID,
                'chat': newChatID,
                'text': newMessage,
            },
            {
                headers: {
                    "ngrok-skip-browser-warning": "true",
                    "Authorization": `Bearer ${accessToken}`
            }
        })

        return newChatID

        

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Chat creation failed:", error.response?.status, error.response?.data);
        } else {
            console.error("Chat creation failed:", error);
        }
        return false;
    }
}
