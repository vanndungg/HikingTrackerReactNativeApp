import React, { memo } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";

const DIFFICULTY_CONFIG = {
  High: { color: "#EF4444", bg: "#FEE2E2", label: "Hard" },      
  Medium: { color: "#F59E0B", bg: "#FEF3C7", label: "Moderate" }, 
  Low: { color: "#10B981", bg: "#D1FAE5", label: "Easy" },        
  Default: { color: "#6366F1", bg: "#E0E7FF", label: "Normal" }   
};

const TrailItem = ({ item, onPress, onEdit, onDelete }) => {
  if (!item) return null;

  const theme = DIFFICULTY_CONFIG[item.difficulty] || DIFFICULTY_CONFIG.Default;

  const displayDate = new Date(item.date).toDateString(); 

  const confirmDelete = () => {
    Alert.alert(
      "Remove Trail?",
      `Are you sure you want to remove "${item.name}" from your list?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: onDelete }
      ]
    );
  };

  return (
    <TouchableOpacity 
      style={styles.cardContainer} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        
        {/* Hàng 1: Tên và Ngày */}
        <View style={styles.headerRow}>
          <Text style={styles.trailName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.dateText}>{displayDate}</Text>
        </View>

        {/* Hàng 2: Địa điểm */}
        <View style={styles.locationRow}>
          <Text style={styles.locationText}>📍 {item.location}</Text>
        </View>

        {/* Hàng 3: Các Badge (Tags) thông tin */}
        <View style={styles.tagsWrapper}>
          {/* Badge Độ khó */}
          <View style={[styles.badge, { backgroundColor: theme.bg }]}>
            <Text style={[styles.badgeText, { color: theme.color }]}>
              {item.difficulty}
            </Text>
          </View>

          {/* Badge Độ dài */}
          <View style={styles.metricBadge}>
            <Text style={styles.metricText}>📏 {item.length} km</Text>
          </View>

          {/* Badge Parking (Chỉ hiện nếu có) */}
          {(item.parking === "Yes" || item.parking === "true") && (
            <View style={styles.metricBadge}>
              <Text style={styles.metricText}>🅿️ Parking</Text>
            </View>
          )}
        </View>

        {/* Đường kẻ ngang phân cách */}
        <View style={styles.divider} />

        {/* Hàng 4: Các nút hành động (Edit / Delete) */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
            <Text style={styles.editText}>EDIT</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={confirmDelete}>
            <Text style={styles.deleteText}>DELETE</Text>
          </TouchableOpacity>
        </View>

      </View>
    </TouchableOpacity>
  );
};

export default memo(TrailItem);

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3, 
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  cardContent: {
    padding: 16,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  trailName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    flex: 1,
    marginRight: 10,
  },
  dateText: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "500",
  },
  locationRow: {
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: "#64748B",
  },
  tagsWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  metricBadge: {
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  metricText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 12,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16,
  },
  actionButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  editText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0EA5E9", 
  },
  deleteText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#EF4444", 
  },
});