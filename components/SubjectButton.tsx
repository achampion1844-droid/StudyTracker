import { View, Text, TouchableOpacity, Pressable, Alert } from 'react-native'
import React, { useEffect, useState } from 'react'
import Icon from './Icon'
import { deleteSubject, subjectInfoType } from '../UserInfo/userInfo'

type SubjectButtonProp = subjectInfoType & {
    filterBySubject: (subjectName:string | null) => void
    isActive: string
    setIsActive: React.Dispatch<React.SetStateAction<string>>
}
const SubjectButton = ({isActive, setIsActive, icon, subjectName, numSubStudyItems, id, filterBySubject} : SubjectButtonProp) => {
    const isPressed = isActive === id
    const THEME = {
        icon: {
            size: 38
        }
    }

    function subjectIsPressed() {
        if (isActive == id) {
            setIsActive('')
            filterBySubject(null)
        } else {
            setIsActive(id)
            filterBySubject(subjectName) 
        }
        
    }

    function deleteButton(id:string) {
        deleteSubject(id)
    }
    function didNotWantToDelete() {
        console.log('hi')
    }

    function longPress() {
        Alert.alert('Delete Subject', 'Do you want to delete this subject?', [
            {
                text: 'Yes',
                onPress: () => deleteButton(id)
            },
            {
                text: 'No',
                onPress: () => didNotWantToDelete()
            }
        ], {
            cancelable: true,
            onDismiss: () => console.log('hi')
        })
    }

  return (
    <View>
        <View className='relative'>
            {/* <Pressable onPress={() => deleteButton(id)} className='absolute -top-2 -left-2 z-10 border-2 border-black bg-white w-5 h-5 rounded-full items-center justify-center'>
                <Text className='text-xs'>❌</Text>
            </Pressable> */}
            <Pressable onPress={subjectIsPressed} onLongPress={longPress}>
                <View className={`${isPressed ? 'bg-customStudyButton ' : 'bg-white'} h-20 w-fit pr-4 rounded-2xl flex-row`}>
                    <View className='h-20 w-12 justify-center items-center'>
                        <Icon source={icon} style={THEME.icon.size}/>
                    </View>
                    <View className='w-36 items-center justify-center'>
                        <Text numberOfLines={1} className={`${isPressed ? 'text-white' : 'text-gray-900'} font-bold text-lg`}>{subjectName}</Text>
                        <Text className={`${isPressed ? 'text-white' : 'text-gray-900'} font-extralight text-xs pt-1`}>{numSubStudyItems} Study Item{numSubStudyItems === 1 ? '': 's'} Today</Text>
                    </View>
                </View>
            </Pressable>
        </View>
        
    </View>
  )
}

export default SubjectButton