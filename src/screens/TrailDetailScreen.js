import React, { useState, useLayoutEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import TrailEditor from "../components/TrailEditor";

export default function TrailDetailScreen({ route, navigation }) {
  const { trail, refresh } = route.params;
  const [isEditorOpen, setEditorOpen] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: trail.name || "Trail Details",
      headerBackTitle: "Back", 
    });
  }, [navigation, trail]);

  const handleUpdateSuccess = () => {
    if (refresh) refresh();
    setEditorOpen(false);
    navigation.goBack();
  };

  const DetailRow = ({ label, value, icon }) => (
    <View style={styles.detailRow}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section: Tên và Độ khó */}
        <View style={styles.headerSection}>
          <Text style={styles.trailName}>{trail.name}</Text>
          <View style={[
            styles.badge, 
            trail.difficulty === 'High' ? styles.bgRed : 
            trail.difficulty === 'Medium' ? styles.bgOrange : styles.bgGreen
          ]}>
            <Text style={[
              styles.badgeText,
              trail.difficulty === 'High' ? styles.textRed : 
              trail.difficulty === 'Medium' ? styles.textOrange : styles.textGreen
            ]}>
              {trail.difficulty} Difficulty
            </Text>
          </View>
        </View>

        {/* Info Grid Section */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Key Information</Text>
          
          <DetailRow 
            icon="📍" 
            label="Location" 
            value={trail.location} 
          />
          
          <DetailRow 
            icon="📅" 
            label="Date Visited" 
            value={new Date(trail.date).toDateString()} 
          />
          
          <DetailRow 
            icon="📏" 
            label="Length" 
            value={`${trail.length} km`} 
          />
          
          <DetailRow 
            icon="🅿️" 
            label="Parking" 
            value={(trail.parking === "Yes" || trail.parking === true) ? "Available" : "Not Available"} 
          />
        </View>

        {/* Description Section */}
        {trail.description ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>My Notes</Text>
            <Text style={styles.descriptionText}>{trail.description}</Text>
          </View>
        ) : null}

      </ScrollView>

      {/* Floating Edit Button (Nút nổi) */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.editButton} onPress={() => setEditorOpen(true)}>
          <Text style={styles.editButtonText}>Edit Details</Text>
        </TouchableOpacity>
      </View>

      {/* Modal Editor tái sử dụng */}
      <TrailEditor
        isVisible={isEditorOpen}
        onClose={() => setEditorOpen(false)}
        existingItem={trail}
        onSuccess={handleUpdateSuccess}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC", 
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100, 
  },
  headerSection: {
    marginBottom: 24,
  },
  trailName: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
    lineHeight: 40,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
  },
  badgeText: {
    fontWeight: "700",
    fontSize: 14,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  bgGreen: { backgroundColor: "#DCFCE7" },
  textGreen: { color: "#166534" },
  bgOrange: { backgroundColor: "#FFEDD5" },
  textOrange: { color: "#9A3412" },
  bgRed: { backgroundColor: "#FEE2E2" },
  textRed: { color: "#991B1B" },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#64748B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  iconBox: {
    width: 40,
    height: 40,
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  icon: {
    fontSize: 20,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  detailValue: {
    fontSize: 16,
    color: "#0F172A",
    fontWeight: "500",
    marginTop: 2,
  },
  descriptionText: {
    fontSize: 16,
    color: "#475569",
    lineHeight: 24,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  editButton: {
    backgroundColor: "#0F172A", 
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  editButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});