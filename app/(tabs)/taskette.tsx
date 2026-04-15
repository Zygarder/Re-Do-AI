import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTodos } from '@/context/_todo-context';

// Define what a message looks like
type Message = { id: string; role: 'user' | 'model'; text: string; };

export default function TasketteScreen() {
  const { todos } = useTodos(); // <--- 2. Get the actual app data
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: "Hi! I'm Taskette. I can help you with your tasks or show you around the app. What's on your mind?" }
  ]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    setInputText(''); 
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: userText }]);
    setIsLoading(true);

    try {
      // 1. Safe Data Extraction (Adding fallbacks just in case 'todos' isn't loaded yet)
      const safeTodos = todos || [];
      const activeTasks = safeTodos.filter(t => !t.completed && !t.isDeleted).map(t => t.text).join(', ');
      const completedTasks = safeTodos.filter(t => t.completed && !t.isDeleted).map(t => t.text).join(', ');
      const binTasks = safeTodos.filter(t => t.isDeleted).map(t => t.text).join(', ');

      const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: `
              You are Taskette, the specialized AI assistant for this Todo app. 
              
              STRICT BOUNDARIES:
              - You ONLY assist with navigating the app, managing tasks, categories, and the bin.
              - If the user asks about ANYTHING else, politely refuse and say: "I'm sorry, I'm only here to help you manage your tasks and navigate this app!"
              - Keep responses very short and helpful.

              APP NAVIGATION INFO:
              - Tab 1: "To Do" (Current active tasks)
              - Tab 2: "Completed" (Tasks already finished)
              - Tab 3: "Taskette" (This chat)
              - Features: Search (magnifying glass), Recycle Bin (trash icon), Categories (grid icon).

              USER'S CURRENT DATA:
              - Active Tasks: ${activeTasks || 'None'}
              - Completed Tasks: ${completedTasks || 'None'}
              - In the Bin: ${binTasks || 'None'}
            `}]
          },
          contents: [{ role: "user", parts: [{ text: userText }] }]
        })
      });

      const data = await response.json();

      // 2. CATCH API ERRORS! If Google is mad, we want to know why.
      if (!response.ok) {
        console.error("GOOGLE API ERROR:", data);
        throw new Error(data.error?.message || "API Rejected the request");
      }

      // 3. Extract the text
      if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
        const tasketteText = data.candidates[0].content.parts[0].text;
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: tasketteText }]);
      } else {
        throw new Error("No text found in the response candidates.");
      }
      //err massage for gemini API error
    } catch (error) {
      console.error("TASKETTE CRASHED:", error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'model', 
        text: "Do you have Ibuprofen? I have a headache" 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperModel]}>
        {!isUser && <Ionicons name="sparkles" size={16} color="#A1CEDC" style={{ marginRight: 6, marginTop: 4 }} />}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.modelBubble]}>
          <Text style={styles.messageText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} 
      >
        {/* Custom Header */}
        <View style={styles.headerContainer}>
          <Ionicons name="sparkles" size={32} color="#A1CEDC" />
          <Text style={styles.headerTitle}>Taskette</Text>
        </View>

        {/* Chat Log */}
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.chatContainer}
        />

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask Taskette something..."
            placeholderTextColor="#666"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity style={styles.sendButton} onPress={sendMessage} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60 },
  headerContainer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 10 },
  headerTitle: { fontSize: 32, fontWeight: 'bold', color: 'white' },
  chatContainer: { padding: 20, paddingBottom: 10 },
  messageWrapper: { flexDirection: 'row', marginBottom: 15, maxWidth: '85%' },
  messageWrapperUser: { alignSelf: 'flex-end', justifyContent: 'flex-end' },
  messageWrapperModel: { alignSelf: 'flex-start' },
  messageBubble: { padding: 12, borderRadius: 16 },
  userBubble: { backgroundColor: '#A1CEDC', borderBottomRightRadius: 4 },
  modelBubble: { backgroundColor: '#1A1A1A', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#333' },
  messageText: { fontSize: 16, color: '#fff' },
  inputContainer: { flexDirection: 'row', padding: 15, paddingBottom: 25, backgroundColor: '#000', borderTopWidth: 1, borderTopColor: '#222' },
  input: { flex: 1, backgroundColor: '#1A1A1A', color: 'white', borderRadius: 25, paddingHorizontal: 20, paddingVertical: 12, fontSize: 16, marginRight: 10 },
  sendButton: { backgroundColor: '#A1CEDC', width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' }
});