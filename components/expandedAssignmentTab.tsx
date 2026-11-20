import { View, Text, Pressable } from 'react-native'
import React, { useState } from 'react'
import ToggleButton from './Button'
import { deleteAssignment, futureStudiesObjType, studyItemsType } from '../UserInfo/userInfo'

const ExpandedAssignmentTab = ({item, expandStudyItemFunction, handleRemainingStudySessions, activeID, handleFinishedAssignments}: {handleFinishedAssignments(id: string, isCompleted: boolean): Promise<void>, item:studyItemsType, expandStudyItemFunction(assignmentID:string):void, handleRemainingStudySessions(extraDates:futureStudiesObjType):any, activeID:string}) => {

    const [studyPageId, setStudyPageId] = useState<number>(1)


    function deleteButton(id:string) {
        deleteAssignment(id)
    }

    function moveToNewPage(id:number) {
        // console.log(id)
        setStudyPageId(id)
    }

  return (
    <View className='rounded-3xl h-[500px] flex-row mx-2 px-2 relative'>
        <Pressable onPress={() => deleteButton(item.assignmentID)} className='absolute -top-1 left-1 z-10 border-2 border-black bg-white w-5 h-5 rounded-full items-center justify-center'>
            <Text className='text-xs'>❌</Text>
        </Pressable>
        <Pressable className='border-black border-2 flex-1 flex-row rounded-3xl' onPress={() => expandStudyItemFunction(item.assignmentID)}>
            <View className='flex-col w-full relative'>
                <View className='border-2 border-cyan-300 flex-row w-full h-28 rounded-3xl'>
                    <View className='flex-grow pl-3 pt-3 '>
                        <View className='self-start'>
                            <Text className='bg-blue-400 w-fit py-1 px-2 rounded-xl text-stone-100'>{handleRemainingStudySessions(item.extraDates)} Days Left!</Text>
                        </View>
                        <Text className='pt-2 font-bold text-base'>{item.assignmentName}</Text>
                        <Text className='pt-2 font-normal text-sm flex-1 line-clamp-1 w-60'>{item.assignmentDescription}</Text>
                    </View>
            
            
                    <View className='w-16 items-center justify-center'>
                        <ToggleButton activeID={activeID} extraDates={item.extraDates} alreadyCompletedAssignment={item.isCompleted} assignmentId={item.assignmentID} finishedAssignment={handleFinishedAssignments}/> 
                    </View>
                </View>
                
                
                
                {studyPageId===1 && <View className='flex-1 w-full justify-center items-center'>
                    <Text>Google Docs Link</Text>
                </View>}

                {studyPageId===2 && <View className='flex-1 w-full justify-center items-center'>
                    <Text>Pictures</Text>
                </View>}


                {studyPageId===3 && <View className='flex-1 w-full justify-center items-center'>
                    <Text>Any Notes</Text>
                </View>}


                {studyPageId===4 && <View className='flex-1 w-full justify-center items-center'>
                    <Text>Random Stuff</Text>
                </View>}


                
                
                <View className='absolute h-8 w-full bottom-0 left-0 flex-row items-center justify-center'>
                    <Pressable onPress={() => moveToNewPage(1)} className={`${studyPageId===1 ? 'bg-white' : 'bg-cyan-200'} rounded-2xl w-10 mr-3 items-center justify-center`}>
                        <Text className='text-lg'>👻</Text>
                    </Pressable>
                    <Pressable onPress={() => moveToNewPage(2)} className={`${studyPageId===2 ? 'bg-white' : 'bg-cyan-200'} rounded-2xl w-10 mr-3 items-center justify-center`}>
                        <Text className='text-lg'>🎉</Text>
                    </Pressable>
                    <Pressable onPress={() => moveToNewPage(3)} className={`${studyPageId===3 ? 'bg-white' : 'bg-cyan-200'} rounded-2xl w-10 mr-3 items-center justify-center`}>
                        <Text className='text-lg'>📚</Text>
                    </Pressable>
                    <Pressable onPress={() => moveToNewPage(4)} className={`${studyPageId===4 ? 'bg-white' : 'bg-cyan-200'} rounded-2xl w-10 mr-3 items-center justify-center`}>
                        <Text className='text-lg'>🦁</Text>
                    </Pressable>
                </View>
            </View>
            
        </Pressable>
    </View>
  )
}

export default ExpandedAssignmentTab