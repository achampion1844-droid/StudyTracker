import { View, Text, Pressable, FlatList, Modal, TextInput } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import Icon from '../../../components/Icon'
import {getIndividualMessagesApi, getIndividualMessagesType, getNewPersonOrContacts, getUserMessagePageSummaryInfoApi, personToMessageType, userMessageSummaryType } from '../../../UserInfo/userMessage'
import MessageModal from '../../../components/messageModal'
import { getUserData, userDataType } from '../../../UserInfo/userInfo'
import NewMessageModal from '../../../components/NewMessageModal'

const home = () => {
  const THEME = {icon: {size: 55}}
  const [messageSummaryData, setMessageSummaryData] = useState<userMessageSummaryType[]>([])
  const [individualMessages, setIndividualMessages] = useState<getIndividualMessagesType[]>([])
  const [userData, setUserData] = useState<userDataType>({name: '', id: '', email: ''})
  const [isMessaging, setIsMessaging] = useState<boolean>(false)
  const [DMChatInfo, setDMChatInfo] = useState<userMessageSummaryType | undefined>(undefined)
  const [DMMessageInfo, setDMMessageInfo] = useState<getIndividualMessagesType | undefined>(undefined)
  const [chatIDs, setChatIDs] = useState<string[]>([])
  const [messagingSearchBar, setMessagingSearchBar] = useState<boolean>(false)
  const [messageSearchInputValue, setMessageSearchInputValue] = useState<string>('')
  const [searchUsersData, setSearchUsersData] = useState<personToMessageType[]>([])
  const [isNewMessageModel, setIsNewMessageModal] = useState<boolean>(false)
  const [newMessageUsersData, setNewMessageUsersData] = useState<personToMessageType[]>([])

  useEffect(() => {
    const query = messageSearchInputValue.trim()
    if (query.length < 2) {
      return
    }
    const timer = setTimeout( async () => {
      const users = await getNewPersonOrContacts(messageSearchInputValue)
      if (!users) {
        setSearchUsersData([])
        return false
      }
      setSearchUsersData(users)
      console.log(users)
      console.log('three seconds later')
    }, 300)

    return () => clearTimeout(timer)
  }, [messageSearchInputValue])


  useEffect(() => {
    async function getMessageData() {
      const [userData] = await Promise.all([
          getUserData(),
      ])
      if (!userData) return false
      setUserData(userData)
      const messageSummaryDataAccess = await getUserMessagePageSummaryInfoApi(userData.id)
      if (!messageSummaryDataAccess) return false
      setMessageSummaryData(messageSummaryDataAccess)
      const ChatIDsFinder = messageSummaryDataAccess.map(item => item.ChatId)
      setChatIDs(ChatIDsFinder)
    }
    getMessageData()
  },[])

  async function loadMessageHistory(ChatId:string) {
    console.log('id', ChatId)
    const chatData:userMessageSummaryType | undefined = messageSummaryData.find(item => item.ChatId === ChatId)
    if (!chatData) return false
    const getIndividualMessagesApiResults = await getIndividualMessagesApi(ChatId)
    if (!getIndividualMessagesApiResults) return false
    getIndividualMessagesApiResults.messages.reverse()
    setIndividualMessages([getIndividualMessagesApiResults])
    setDMChatInfo(chatData)
    setDMMessageInfo(getIndividualMessagesApiResults)
    setIsMessaging(true)
  }
  function searchMessages() {
    console.log('searching messages')
  }

  async function triggerBtn() {
    const values:userMessageSummaryType[] | false = await getUserMessagePageSummaryInfoApi(userData.id)
    console.log('values', values)
  }

  async function messageNewPeopleOrContacts() {
    setMessagingSearchBar(prev => !prev)
    // await getNewPersonOrContacts()
  }

  function openSearchedMessage(item:personToMessageType) {
    setNewMessageUsersData(prev => [...prev, item])
    setIsNewMessageModal(true)
  }

  return (
    <SafeAreaView className='relative h-full w-full items-center'>

      <Pressable onPress={triggerBtn} className='absolute top-40 right-4 justify-center items-center h-12 w-20 rounded-3xl bg-red-500 active:bg-slate-100 z-10'>
        <Text className='text-xl'>←</Text>
      </Pressable>

      { DMChatInfo && DMMessageInfo &&
        <SafeAreaProvider>
          <MessageModal userID={userData.id} isMessaging={isMessaging} setIsMessaging={setIsMessaging} DMChatInfo={DMChatInfo} setDMChatInfo={setDMChatInfo} DMMessageInfo={DMMessageInfo} setDMMessageInfo={setDMMessageInfo}/>
        </SafeAreaProvider>
      }

      { isNewMessageModel && 
        <NewMessageModal isNewMessageModel={isNewMessageModel} setIsNewMessageModal={setIsNewMessageModal} userID={userData.id} newMessageUsersData={newMessageUsersData}/>
      }
        
      


    
      {messagingSearchBar ? 
        <TextInput 
          className='border-2 w-[90%] h-10 px-4 mt-6 mb-12'
          value={messageSearchInputValue}
          onChangeText={setMessageSearchInputValue}
        />
        : 
          <View className=' h-28 w-[95%] flex-row justify-between items-center'>
            <Pressable onPress={messageNewPeopleOrContacts}>
              <Text className='text-5xl pt-2'>Messages 💬</Text>
            </Pressable>
            
            <Pressable onPress={searchMessages} className='h-24 w-24 pr-4 items-center justify-center'>
              <Text className='text-6xl pt-3 pl-3'>🔍</Text>
            </Pressable>
            
          </View>
        }

      
      
      {
        searchUsersData.length !== 0 ? 
          <FlatList 
          className='h-full'
          data={searchUsersData}
          keyExtractor={item => item.id}
          renderItem={({item}: {item:personToMessageType}) => 
            <Pressable className='flex-col h-24 w-screen self-center items-center justify-center border-b-2 border-gray-500 pb-2 active:bg-gray-300' onPress={() => openSearchedMessage(item)}>
              <View className='w-full flex-row  flex-1 h-24'>
                    <View className='justify-center items-center w-20 pl-2 pt-2'>
                        <Icon source={require('../../../assets/icons/BookIcon.jpg')} style={THEME.icon.size}/>
                    </View>
                    <View className='flex-grow pr-3 pl-2 h-full justify-center'>
                      <View className=''>
                        <Text className='text-xl w-fit' numberOfLines={1} ellipsizeMode='tail'>{item.username}</Text>
                        <Text className='text-md w-fit text-gray-500' numberOfLines={1} ellipsizeMode='tail'>{!item.firstName && !item.lastName? `${item.firstName} ${item.lastName}` : item.email}</Text>
                      </View>
                      
                    </View> 
              </View>
            </Pressable>
          }
      
        />
        :
        <FlatList 
          className='h-full'
          data={messageSummaryData}
          keyExtractor={item => item.ChatId}
          renderItem={({item}: {item:userMessageSummaryType}) => 
            <Pressable className='rounded-3xl flex-col h-28 w-screen self-center items-center justify-center' onPress={() => loadMessageHistory(item.ChatId)}>
              <View className='w-full flex-row mb-3 flex-1 h-28'>
                    <View className='justify-center items-center w-20 pl-2'>
                        <Icon source={require('../../../assets/icons/BookIcon.jpg')} style={THEME.icon.size}/>
                    </View>
                    <View className='flex-grow pr-3 pl-2'>
                        <View className='flex-row items-top justify-between h-10 items-start'>
                          <View className='flex-1 mr-2 h-full justify-end'>
                            <Text className='font-bold text-lg h-full pt-4' numberOfLines={1} ellipsizeMode='tail'>{item.username}</Text>
                          </View>
                          <Text className='text-sm flex-2 pr-2 pt-5'>{item.timeSinceLastMessage}</Text>
                        </View>
                        
                        <View className=' w-[340px] flex-1 justify-center'>
                          <Text className='font-normal text-md leading-6' numberOfLines={2} ellipsizeMode='tail'>{item.lastMessage}</Text>
                        </View>
                        
                    </View> 
              </View>
              <View className='flex-row-reverse w-full'>
                <View className='h-2 w-[77%] border-b-2 border-gray-400 mr-5'></View>
              </View>
            </Pressable>
          }
      
          /> }
    </SafeAreaView>
  )
}

export default home