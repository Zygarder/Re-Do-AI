import React from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Link, Tabs } from "expo-router";
import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/Colors";
import { useColorScheme } from "@/components/useColorScheme";
import { useClientOnlyValue } from "@/components/useClientOnlyValue";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        // 1. THIS REMOVES THE ANNOYING WHITE TOP HEADER
        headerShown: false, 
        
        // 2. THIS MAKES THE BOTTOM TAB BAR DARK
        tabBarStyle: {
          backgroundColor: '#000000', 
          borderTopColor: '#222222', // Gives it a subtle dark border line
        },
        tabBarActiveTintColor: '#4facfe', // The bright blue color for the tab you are currently on
        tabBarInactiveTintColor: '#666666', // A muted grey for the tabs you aren't on
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'To Do',
          tabBarIcon: ({ color }) => <Ionicons name="list" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore" // Or whatever your second file is named (e.g., "two")
        options={{
          title: 'Completed',
          tabBarIcon: ({ color }) => <Ionicons name="checkmark-done" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="taskette" 
        options={{
          title: 'Taskette',
          tabBarIcon: ({ color }) => <Ionicons name="sparkles" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}