import { View, Text, Modal, Pressable, ScrollView, Animated, Platform, Keyboard, Easing, TextInput } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { createNewChat, personToMessageType, postIndividualMessagesApi } from '../UserInfo/userMessage'

const NewMessageModal = ({isNewMessageModel, setIsNewMessageModal, userID, newMessageUsersData}: {isNewMessageModel:boolean, setIsNewMessageModal:(value:boolean) => void, userID:string, newMessageUsersData: personToMessageType[]}) => {
    
    const [newMessage, setNewMessage] = useState<string>('')
    const [keyboardHeight, setKeyboardHeight] = useState(0)
    const [hasAlreadyMessaged, setHasAlreadyMessaged] = useState<boolean>(false)
    const [chatID, setChatID] = useState<string>('')
    
    const scrollViewRef = useRef(null)

    const bottom = useRef(new Animated.Value(0)).current
    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide': 'keyboardDidHide'

        const showSub = Keyboard.addListener(showEvent, (e) => {
            const height = e.endCoordinates.height
            setKeyboardHeight(height)
            Animated.timing(bottom, {
                toValue: height - 10,
                duration: Platform.OS === 'ios' ? e.duration : 250,
                easing: Easing.out(Easing.ease),
                useNativeDriver: false,
            }).start();
        })

        const hideSub = Keyboard.addListener(hideEvent, (e) => {
            setKeyboardHeight(0);
            Animated.timing(bottom, {
                toValue: 0,
                duration: Platform.OS === 'ios' ? e.duration : 250,
                easing: Easing.out(Easing.ease),
                useNativeDriver: false,
            }).start();
        });

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    },[bottom])

    function finishedMessage() {
        setIsNewMessageModal(false)
    }

    async function submitNewMessage() {
        console.log("create the new chat, tie the users together, and send the message")
        console.log(newMessageUsersData)
        if (!hasAlreadyMessaged) {
            const chatID = await createNewChat(userID, newMessageUsersData, newMessage)
            setHasAlreadyMessaged(true)
            if (chatID) setChatID(chatID)
        } else {
            await postIndividualMessagesApi(chatID, newMessage)
        }

    }


  return (
    <Modal
            animationType='slide'
            onRequestClose={() => setIsNewMessageModal(false)}
            visible={isNewMessageModel}
        >
            <SafeAreaView className='border-4 border-red-500 h-full'>
                <View className='relative h-full border-2 border-blue-700'>
                    <Pressable onPress={finishedMessage} className='absolute top-14 left-4 justify-center items-center h-12 w-12 rounded-3xl bg-customButtonBlue/85 active:bg-slate-100 z-10'>
                        <Text className='text-xl'>←</Text>
                    </Pressable>

                    {/* <Pressable onPress={triggerBtn} className='absolute top-40 right-4 justify-center items-center h-12 w-20 rounded-3xl bg-red-500 active:bg-slate-100 z-10'>
                        <Text className='text-xl'>←</Text>
                    </Pressable> */}

                    

                    <Animated.View 
                        style={[{ bottom }]}
                        className='absolute bottom-0 w-full h-10 border-2 bg-gray-300 flex-row'>
                        <TextInput 
                            onChangeText={setNewMessage}
                            value={newMessage}
                            className='border-2 h-full pl-4 text-black placeholder:text-black flex-1'
                            placeholder='Message'
                        />
                        <Pressable onPress={() => submitNewMessage()} className='border-2 w-16 justify-center items-center h-full'>
                            <Text>Submit</Text>
                        </Pressable>
                    </Animated.View>
                    
                </View>
                
            </SafeAreaView>
        </Modal>
  )
}

export default NewMessageModal