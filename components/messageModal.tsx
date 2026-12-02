import { View, Text, Modal, Pressable, ScrollView, TextInput, Animated, Keyboard, Platform, Easing } from 'react-native'
import React, { useState, useRef, useEffect } from 'react'
import { getIndividualMessagesApi, getIndividualMessagesType, getUserMessagePageSummaryInfoApi, postIndividualMessagesApi, userMessageSummaryType } from '../UserInfo/userMessage'
import { SafeAreaView } from 'react-native-safe-area-context'

const MessageModal = ({
    isMessaging, 
    setIsMessaging, 
    DMChatInfo, 
    setDMMessageInfo, 
    setDMChatInfo, 
    DMMessageInfo,
    userID,
        }:{
    isMessaging:boolean, 
    setIsMessaging(value:boolean):void, 
    DMChatInfo:userMessageSummaryType | undefined, 
    setDMMessageInfo: React.Dispatch<React.SetStateAction<getIndividualMessagesType | undefined>>, 
    setDMChatInfo:React.Dispatch<React.SetStateAction<userMessageSummaryType | undefined>>, 
    userID:string,
    DMMessageInfo:getIndividualMessagesType | undefined}) => {
  

    const [newMessage, setNewMessage] = useState<string>("")
    const [keyboardHeight, setKeyboardHeight] = useState(0)
    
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
        setIsMessaging(false)
        // console.log('DMChatInfo', DMChatInfo)
        // console.log('DMMessageInfo', DMMessageInfo)
    }

    async function triggerBtn() {
        // await getIndividualMessagesApi()
    }

    async function submitNewMessage(chatID: string) {
        await postIndividualMessagesApi(chatID, newMessage)
        setNewMessage('')
    }
    
    const scrollViewRef = useRef(null)
  
    return (
        <Modal
            animationType='slide'
            onRequestClose={() => setIsMessaging(false)}
            visible={isMessaging}
        >
            <SafeAreaView className='border-4 border-red-500 h-full'>
                <View className='relative h-full border-2 border-blue-700'>
                    <Pressable onPress={finishedMessage} className='absolute top-14 left-4 justify-center items-center h-12 w-12 rounded-3xl bg-customButtonBlue/85 active:bg-slate-100 z-10'>
                        <Text className='text-xl'>←</Text>
                    </Pressable>

                    {/* <Pressable onPress={triggerBtn} className='absolute top-40 right-4 justify-center items-center h-12 w-20 rounded-3xl bg-red-500 active:bg-slate-100 z-10'>
                        <Text className='text-xl'>←</Text>
                    </Pressable> */}

                    <ScrollView 
                        className='mb-12'
                        ref={scrollViewRef}
                        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({animated: false})}
                    >
                        {DMMessageInfo && DMMessageInfo.messages.map(message => (
                            <Animated.View style={[{ bottom }]} key={message.messageID} className={`${message.creatorID === userID ? 'self-end': 'self-start'} mx-4 px-4 mt-4 justify-center py-3 rounded-3xl max-w-[70%] w-fit bg-sky-400`}>
                                <Text className='text-md font-semibold text-white'>{message.message}</Text>
                            </Animated.View>
                        ))}
                    </ScrollView>

                    <Animated.View 
                        style={[{ bottom }]}
                        className='absolute bottom-0 w-full h-10 border-2 bg-gray-300 flex-row'>
                        <TextInput 
                            onChangeText={setNewMessage}
                            value={newMessage}
                            className='border-2 h-full pl-4 text-black placeholder:text-black flex-1'
                            placeholder='Message'
                        />
                        <Pressable onPress={() => submitNewMessage(DMChatInfo?.ChatId)} className='border-2 h-8 w-16 justify-center items-center h-full'>
                            <Text>Submit</Text>
                        </Pressable>
                    </Animated.View>
                    
                </View>
                
            </SafeAreaView>
        </Modal>
    
  )
}

export default MessageModal