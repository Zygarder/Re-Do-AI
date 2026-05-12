import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTodos } from '@/context/_todo-context';

// Define what a message looks like
type Message = { id: string; role: 'user' | 'model'; text: string; };

export default function TasketteScreen() {
  const { 
    todos, categories, addTodo, toggleTodo, updateTodo, 
    moveToBin, restoreTodo, deleteForever, addCategory, 
    deleteCategory, assignCategory 
  } = useTodos();// <--- 2. Get the actual app data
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
     const safeTodos = todos || [];
      const safeCategories = categories || [];

      // 1. Fixed the filters!
      const activeTasks = safeTodos.filter(t => !t.completed && !t.isDeleted).map(t => `[ID: ${t.id}] ${t.text}`).join(', ');
      const completedTasks = safeTodos.filter(t => t.completed && !t.isDeleted).map(t => `[ID: ${t.id}] ${t.text}`).join(', ');
      const binTasks = safeTodos.filter(t => t.isDeleted).map(t => `[ID: ${t.id}] ${t.text}`).join(', ');
      
      // 2. Renamed to categoryList and mapped the actual categories array!
      const categoryList = safeCategories.map(c => `[ID: ${c.id}] ${c.name}`).join(', ');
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
              - CRITICAL: NEVER ask the user for a task ID or category ID! The user does not know them. You must silently match the text they type to the IDs provided in the USER'S CURRENT DATA below.

              APP NAVIGATION INFO:
              - Tab 1: "To Do" (Current active tasks)
              - Tab 2: "Completed" (Tasks already finished)
              - Tab 3: "Taskette" (This chat)
              - Features: Search (magnifying glass), Recycle Bin (trash icon), Categories (grid icon).

              USER'S CURRENT DATA:
              - Active Tasks: ${activeTasks || 'None'}
              - Completed Tasks: ${completedTasks || 'None'}
              - In the Bin: ${binTasks || 'None'}
              - Categories: ${categoryList || 'None'}
            `}]
          },
          contents: [{ role: "user", parts: [{ text: userText }] }],
          
          // ==========================================
          // NEW ADDITION #1: The Complete Tool Box
          // ==========================================
          tools: [{
            functionDeclarations: [
              {
                name: "addTodo",
                description: "Adds a new task to the user's Todo list. Call this when the user explicitly asks to add, create, or remember a task.",
                parameters: {
                  type: "OBJECT",
                  properties: { taskName: { type: "STRING", description: "The name or description of the task to add" } },
                  required: ["taskName"]
                }
              },
              {
                name: "toggleTodo",
                description: "Marks a task as completed or uncompleted. Call this when the user says they finished a task or need to uncheck it.",
                parameters: {
                  type: "OBJECT",
                  properties: { id: { type: "STRING", description: "The exact ID of the task to toggle" } },
                  required: ["id"]
                }
              },
              {
                name: "updateTodo",
                description: "Edits or renames an existing task.",
                parameters: {
                  type: "OBJECT",
                  properties: { 
                    id: { type: "STRING", description: "The exact ID of the task to edit" },
                    newText: { type: "STRING", description: "The new text/name for the task" }
                  },
                  required: ["id", "newText"]
                }
              },
              {
                name: "moveToBin",
                description: "Moves a specific task to the recycle bin. Call this when the user asks to delete, remove, or trash a task.",
                parameters: {
                  type: "OBJECT",
                  properties: { id: { type: "STRING", description: "The exact ID of the task to move to the bin" } },
                  required: ["id"]
                }
              },
              {
                name: "restoreTodo",
                description: "Recovers a task from the recycle bin back to the active list.",
                parameters: {
                  type: "OBJECT",
                  properties: { id: { type: "STRING", description: "The exact ID of the task to restore" } },
                  required: ["id"]
                }
              },
              {
                name: "deleteForever",
                description: "Permanently deletes a task from the bin.",
                parameters: {
                  type: "OBJECT",
                  properties: { id: { type: "STRING", description: "The exact ID of the task to permanently delete" } },
                  required: ["id"]
                }
              },
              {
                name: "addCategory",
                description: "Creates a new category for tasks.",
                parameters: {
                  type: "OBJECT",
                  properties: { 
                    name: { type: "STRING", description: "The name of the new category" },
                    color: { type: "STRING", description: "A hex color code for the category (e.g., #ff0000)" }
                  },
                  required: ["name", "color"]
                }
              },
              {
                name: "deleteCategory",
                description: "Deletes an existing category.",
                parameters: {
                  type: "OBJECT",
                  properties: { id: { type: "STRING", description: "The exact ID of the category to delete" } },
                  required: ["id"]
                }
              },
              {
                name: "assignCategory",
                description: "Assigns a task to a specific category, or removes it from a category.",
                parameters: {
                  type: "OBJECT",
                  properties: { 
                    todoId: { type: "STRING", description: "The exact ID of the task" },
                    categoryId: { type: "STRING", description: "The exact ID of the category, or empty string to remove category" }
                  },
                  required: ["todoId"]
                }
              }
            ]
          }],
          // ==========================================
        })
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("GOOGLE API ERROR:", data);
        throw new Error(data.error?.message || "API Rejected the request");
      }

     // ==========================================
      // NEW ADDITION #2: The Ultimate Fork in the Road
      // ==========================================
      const responsePart = data.candidates?.[0]?.content?.parts?.[0];

      if (responsePart?.functionCall) {
        const functionName = responsePart.functionCall.name;
        const args = responsePart.functionCall.args;

        if (functionName === "addTodo") {
          addTodo(args.taskName); 
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Got it! I just added "${args.taskName}" to your To Do list. ` }]);
        
        } else if (functionName === "toggleTodo") {
          toggleTodo(args.id);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Done! I've updated the status of that task. ` }]);
        
        } else if (functionName === "updateTodo") {
          updateTodo(args.id, args.newText);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Renamed it! It's now "${args.newText}". ` }]);
        
        } else if (functionName === "moveToBin") {
          moveToBin(args.id);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Done, I moved that task to the bin.` }]);
        
        } else if (functionName === "restoreTodo") {
          restoreTodo(args.id);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `That task is back in your active list.` }]);
        
        } else if (functionName === "deleteForever") {
          deleteForever(args.id);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `That task has been permanently deleted. Don't blame me if it was an accident, you made me do this.` }]);
        
        } else if (functionName === "addCategory") {
          addCategory(args.name, args.color || "#cccccc");
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `I've created the "${args.name}" category for you! ` }]);
        
        } else if (functionName === "deleteCategory") {
          deleteCategory(args.id);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Done, I removed that category for you.` }]);
        
        } else if (functionName === "assignCategory") {
          assignCategory(args.todoId, args.categoryId || null);
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `Task organized Successfully! ` }]);
        }

      } else if (responsePart?.text) {
        // 3B. Normal text conversation
        const tasketteText = responsePart.text;
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: tasketteText }]);
      } else {
        throw new Error("No text or function call found in the response candidates.");
      }
      // ==========================================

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