import React from "react";
import { StyleSheet, View, Text, FlatList, TouchableOpacity,} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTodos } from "@/context/_todo-context";
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  const { todos, toggleTodo, moveToBin, categories } = useTodos();

  // FILTER: Only show tasks that are checked off and NOT in the bin
  const completedTodos = todos.filter((t) => t.completed && !t.isDeleted);

  // Helper to grab the category dot color
  const getCatColor = (catId?: string) => { 
    const cat = categories.find((c) => c.id === catId); 
    return cat ? cat.color : "transparent"; 
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <View style={styles.container}>
        
        <View style={styles.headerContainer}>
          <Ionicons name="checkbox" size={36} color="#4CAF50" />
          <Text style={styles.headerTitle}>Completed Tasks</Text>
        </View>

        <FlatList
          data={completedTodos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No completed tasks yet. Get to work!</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.taskItem}>
              {/* Un-check button (sends it back to Home) */}
              <TouchableOpacity onPress={() => toggleTodo(item.id)}>
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              </TouchableOpacity>
              
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {item.categoryId && (
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: getCatColor(item.categoryId) }} />
                )}
                <Text style={styles.taskText}>{item.text}</Text>
              </View>

              {/* Delete button (sends it to the Bin) */}
              <TouchableOpacity onPress={() => moveToBin(item.id)}>
                <Ionicons name="trash-outline" size={22} color="#FF5252" />
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  headerContainer: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  headerTitle: { fontSize: 32, fontWeight: 'bold', color: 'white' },
  taskItem: { flexDirection: "row", alignItems: "center", padding: 15, backgroundColor: "#1A1A1A", borderRadius: 10, marginBottom: 10, gap: 12 },
  taskText: { fontSize: 16, color: '#888', textDecorationLine: 'line-through' },
  emptyText: { color: '#666', textAlign: 'center', marginTop: 40, fontSize: 16 }
});