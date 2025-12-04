import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Alert
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Database from "../services/Database"; 

const DEFAULT_FORM = {
  name: "",
  location: "",
  date: new Date(),
  length: "",
  difficulty: "Low", 
  parking: false,
  description: ""
};

export default function TrailEditor({ isVisible, onClose, onSuccess, existingItem }) {
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    if (existingItem) {
      setFormData({
        name: existingItem.name,
        location: existingItem.location,
        date: new Date(existingItem.date),
        length: String(existingItem.length),
        difficulty: existingItem.difficulty,
        parking: existingItem.parking === "Yes" || existingItem.parking === "true" || existingItem.parking === 1,
        description: existingItem.description || ""
      });
    } else {
      setFormData(DEFAULT_FORM);
    }
  }, [existingItem, isVisible]);

  const updateField = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const validateInputs = () => {
    if (!formData.name.trim()) {
      Alert.alert("Missing Info", "Please enter the trail name.");
      return false;
    }
    if (!formData.location.trim()) {
      Alert.alert("Missing Info", "Location is required.");
      return false;
    }
    if (!formData.length || isNaN(parseFloat(formData.length))) {
      Alert.alert("Invalid Input", "Please enter a valid length (km).");
      return false;
    }
    return true;
  };

  const submitForm = () => {
    if (!validateInputs()) return;

    const { name, location, date, length, difficulty, parking, description } = formData;
    const parkingValue = parking ? "Yes" : "No"; // Lưu chuỗi cho dễ đọc thay vì 0/1

    Database.transaction(tx => {
      if (existingItem) {
        tx.executeSql(
          `UPDATE trails SET name=?, location=?, date=?, length=?, difficulty=?, parking=?, description=? WHERE id=?`,
          [name, location, date.toISOString(), length, difficulty, parkingValue, description, existingItem.id],
          (_, result) => {
            if (result.rowsAffected > 0) {
              onSuccess();
            }
          }
        );
      } else {
        tx.executeSql(
          `INSERT INTO trails (name, location, date, length, difficulty, parking, description) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [name, location, date.toISOString(), length, difficulty, parkingValue, description],
          (_, result) => {
            if (result.insertId) {
              onSuccess();
            }
          }
        );
      }
    });
  };

  const renderDifficultyChip = (level) => {
    const isActive = formData.difficulty === level;
    return (
      <TouchableOpacity
        key={level}
        style={[styles.chip, isActive && styles.chipActive]}
        onPress={() => updateField("difficulty", level)}
      >
        <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{level}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={styles.overlay}
      >
        <View style={styles.sheetContainer}>
          
          {/* Header của Sheet */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>
              {existingItem ? "Update Adventure" : "New Adventure"}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.formContent}>
            
            {/* Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Trail Name</Text>
              <TextInput 
                style={styles.input} 
                placeholder="e.g. Blue Mountain Track"
                value={formData.name}
                onChangeText={(t) => updateField("name", t)}
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Location */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput 
                style={styles.input} 
                placeholder="Where is it?"
                value={formData.location}
                onChangeText={(t) => updateField("location", t)}
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Row: Date & Length */}
            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity style={styles.dateSelector} onPress={() => setShowCalendar(true)}>
                  <Text style={styles.dateText}>
                    {formData.date.toLocaleDateString()}
                  </Text>
                  <Text>📅</Text>
                </TouchableOpacity>
              </View>
              
              <View style={[styles.inputGroup, { flex: 0.8 }]}>
                <Text style={styles.label}>Length (km)</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="0.0"
                  keyboardType="numeric"
                  value={formData.length}
                  onChangeText={(t) => updateField("length", t)}
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            {/* Difficulty Chips */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Difficulty</Text>
              <View style={styles.chipWrapper}>
                {["Low", "Medium", "High"].map(renderDifficultyChip)}
              </View>
            </View>

            {/* Parking Switch */}
            <View style={styles.switchContainer}>
              <Text style={styles.label}>Parking Available?</Text>
              <Switch 
                value={formData.parking} 
                onValueChange={(v) => updateField("parking", v)}
                trackColor={{ false: "#E2E8F0", true: "#BBF7D0" }}
                thumbColor={formData.parking ? "#10B981" : "#FFFFFF"}
              />
            </View>

            {/* Description */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes</Text>
              <TextInput 
                style={[styles.input, styles.textArea]} 
                multiline 
                numberOfLines={3}
                placeholder="Any special memories or tips?"
                value={formData.description}
                onChangeText={(t) => updateField("description", t)}
                placeholderTextColor="#94A3B8"
                textAlignVertical="top"
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.submitButton} onPress={submitForm}>
              <Text style={styles.submitButtonText}>
                {existingItem ? "Save Changes" : "Create Adventure"}
              </Text>
            </TouchableOpacity>

          </ScrollView>

          {/* Date Picker Handling */}
          {showCalendar && (
            <DateTimePicker
              value={formData.date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) => {
                setShowCalendar(false);
                if (selectedDate) updateField("date", selectedDate);
              }}
            />
          )}

        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end", 
  },
  sheetContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "85%", 
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
  },
  closeBtn: {
    padding: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#64748B",
  },
  formContent: {
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1E293B",
  },
  textArea: {
    minHeight: 80,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dateSelector: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: {
    fontSize: 16,
    color: "#1E293B",
  },
  chipWrapper: {
    flexDirection: "row",
    gap: 10,
  },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  chipActive: {
    backgroundColor: "#EFF6FF", 
    borderColor: "#3B82F6",    
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  chipTextActive: {
    color: "#3B82F6",
    fontWeight: "700",
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  submitButton: {
    backgroundColor: "#0EA5E9", 
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#0EA5E9",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});