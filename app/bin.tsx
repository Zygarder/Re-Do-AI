import React from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity, Text } from 'react-native';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTodos } from '@/context/_todo-context';

export default function BinScreen() {
  const { todos, restoreTodo, deleteForever } = useTodos();
  const deletedTodos = todos.filter(t => t.isDeleted);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.titleContainer}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={28} color="#fff" /></TouchableOpacity>
        <Ionicons name="trash-bin" size={32} color="#FF5252" />
        <Text style={{ fontSize: 28, fontWeight: 'bold', color: 'white' }}>Recycle Bin</Text>
      </View>
      <FlatList
        data={deletedTodos}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={<Text style={{ color: '#666', textAlign: 'center', marginTop: 20 }}>The bin is empty.</Text>}
        renderItem={({ item }) => (
          <View style={styles.taskItem}>
            <Text style={styles.taskText}>{item.text}</Text>
            <View style={{ flexDirection: 'row', gap: 15 }}>
              <TouchableOpacity onPress={() => restoreTodo(item.id)}><Ionicons name="refresh" size={24} color="#4facfe" /></TouchableOpacity>
              <TouchableOpacity onPress={() => deleteForever(item.id)}><Ionicons name="trash" size={24} color="#FF5252" /></TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', paddingTop: 60 },
  titleContainer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 20 },
  taskItem: { flexDirection: "row", alignItems: "center", justifyContent: 'space-between', padding: 15, backgroundColor: "#1A1A1A", borderRadius: 10, marginBottom: 10 },
  taskText: { fontSize: 16, color: '#888', textDecorationLine: 'line-through', flex: 1 },
});