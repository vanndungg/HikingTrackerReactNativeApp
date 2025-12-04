import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from "react-native";

import TrailItem from "../components/TrailItem";
import TrailEditor from "../components/TrailEditor";

import Database from "../services/Database";

const useTrailManager = () => {
  const [trailList, setTrailList] = useState([]);

  const initData = useCallback(() => {
    Database.transaction(tx => {
      tx.executeSql(
        "CREATE TABLE IF NOT EXISTS trails (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, location TEXT, date TEXT, parking TEXT, length TEXT, difficulty TEXT, description TEXT);"
      );
    });
  }, []);

  const fetchTrails = useCallback(() => {
    Database.transaction(tx => {
      tx.executeSql("SELECT * FROM trails", [], (_, { rows }) => {
        setTrailList(rows._array);
      });
    });
  }, []);

  const removeTrail = (id) => {
    Database.transaction(tx => {
      tx.executeSql("DELETE FROM trails WHERE id = ?", [id], () => {
        fetchTrails(); 
      });
    });
  };

  const removeAll = () => {
    Database.transaction(tx => {
      tx.executeSql("DELETE FROM trails", [], () => {
        console.log("⚠️ All trails wiped successfully");
        fetchTrails();
      });
    });
  };

  useEffect(() => {
    initData();
    fetchTrails();
  }, [initData, fetchTrails]);

  return {
    trailList,
    fetchTrails,
    removeTrail,
    removeAll
  };
};

export default function MyTrailsScreen({ navigation }) {
  const { trailList, fetchTrails, removeTrail, removeAll } = useTrailManager();
  
  const [isEditorVisible, setEditorVisible] = useState(false);
  const [targetTrail, setTargetTrail] = useState(null);

  const onResetPress = () => {
    Alert.alert(
      "Wipe Data",
      "This will permanently delete all your adventure logs. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, Delete All", style: "destructive", onPress: removeAll }
      ]
    );
  };

  const openEditor = (trail = null) => {
    setTargetTrail(trail); 
    setEditorVisible(true);
  };

  return (
    <View style={styles.mainContainer}>
      
      {/* Header Section */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.subHeader}>Welcome back,</Text>
          <Text style={styles.appHeader}>My Adventures</Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.btnDestructive} onPress={onResetPress}>
            <Text style={styles.btnTextSmall}>Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnPrimary} onPress={() => openEditor(null)}>
            <Text style={styles.btnText}>+ New Trail</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main List */}
      <FlatList
        data={trailList}
        keyExtractor={(item) => item.id?.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyLabel}>No trails recorded yet. Let's go hiking!</Text>
        }
        renderItem={({ item }) => (
          <TrailItem
            item={item} 
            onPress={() => navigation.navigate("Details", { trail: item, refresh: fetchTrails })} 
            onEdit={() => openEditor(item)}
            onDelete={() => removeTrail(item.id)}
          />
        )}
      />

      {/* Editor Modal (Form) */}
      <TrailEditor
        isVisible={isEditorVisible}
        onClose={() => setEditorVisible(false)}
        existingItem={targetTrail}
        onSuccess={() => {
          fetchTrails();
          setEditorVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC", 
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 60, 
    paddingBottom: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },

  subHeader: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  appHeader: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1E293B", 
  },

  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10, 
  },

  btnPrimary: {
    backgroundColor: "#0EA5E9", 
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    shadowColor: "#0EA5E9",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  btnDestructive: {
    backgroundColor: "#EF4444",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
  },

  btnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },

  btnTextSmall: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 12,
  },

  listContent: {
    padding: 16,
    paddingBottom: 100,
  },

  emptyLabel: {
    textAlign: "center",
    marginTop: 80,
    fontSize: 16,
    color: "#94A3B8",
    fontStyle: "italic",
  },
});