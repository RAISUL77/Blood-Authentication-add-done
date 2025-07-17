import { View, Text } from 'react-native'
import React from 'react'
import { Tabs } from 'expo-router'

export default function _layout() {
  return (
    <Tabs>
        <Tabs.Screen
            name="index"
            options={{
            headerTitle: 'Home',
            headerTitleAlign: 'center',
            }}
        />
        <Tabs.Screen
            name="Profile"
            options={{
            headerTitle: 'Profile',
            headerTitleAlign: 'center',
            }}
        />
        <Tabs.Screen
            name="Donate"
            options={{
            headerTitle: 'Donate',
            headerTitleAlign: 'center',
            }}
        />
       
    </Tabs>
  )
}