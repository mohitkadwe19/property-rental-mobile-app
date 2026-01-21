import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useAuthStore, usePropertyStore } from "@/src/stores";
import type { Property } from "@/src/types";

// Owner Properties View
function OwnerProperties() {
  const { user } = useAuthStore();
  const {
    ownerProperties,
    isLoading,
    fetchOwnerProperties,
    deleteProperty,
    togglePropertyActive,
  } = usePropertyStore();
  const [filter, setFilter] = useState<
    "all" | "approved" | "pending" | "rejected"
  >("all");

  useEffect(() => {
    if (user?.id) {
      fetchOwnerProperties(user.id);
    }
  }, [user?.id, fetchOwnerProperties]);

  const filteredProperties =
    filter === "all"
      ? ownerProperties
      : ownerProperties.filter((p: Property) => p.status === filter);

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Property",
      "Are you sure you want to delete this property?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteProperty(id),
        },
      ],
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
        return { backgroundColor: "#DCFCE7", color: "#166534" };
      case "pending":
        return { backgroundColor: "#FEF9C3", color: "#854D0E" };
      case "rejected":
        return { backgroundColor: "#FEE2E2", color: "#991B1B" };
      default:
        return { backgroundColor: "#F3F4F6", color: "#374151" };
    }
  };

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <ScrollView
        horizontal
        style={styles.filterRow}
        showsHorizontalScrollIndicator={false}
      >
        {(["all", "approved", "pending", "rejected"] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterTab,
              filter === status && styles.filterTabActive,
            ]}
            onPress={() => setFilter(status)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === status && styles.filterTabTextActive,
              ]}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => user?.id && fetchOwnerProperties(user.id)}
          />
        }
      >
        {isLoading && ownerProperties.length === 0 ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : filteredProperties.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No properties found</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push("/property/new")}
            >
              <Text style={styles.addButtonText}>Add Your First Property</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredProperties.map((property: Property) => (
            <View key={property.id} style={styles.propertyCard}>
              <Image
                source={{
                  uri:
                    property.images[0] || "https://via.placeholder.com/300x200",
                }}
                style={styles.propertyImage}
                contentFit="cover"
              />
              <View style={styles.propertyInfo}>
                <View style={styles.propertyHeader}>
                  <Text style={styles.propertyTitle} numberOfLines={1}>
                    {property.title}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getStatusStyle(property.status)
                          .backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusStyle(property.status).color },
                      ]}
                    >
                      {property.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.propertyLocation}>
                  {property.location.city}, {property.location.state}
                </Text>
                <Text style={styles.propertyPrice}>
                  ${property.pricePerNight}/night
                </Text>

                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => router.push(`/property/${property.id}/edit`)}
                  >
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(property.id)}
                  >
                    <Text
                      style={[styles.actionButtonText, styles.deleteButtonText]}
                    >
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/property/new")}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

// Admin Properties View
function AdminProperties() {
  const {
    allProperties,
    isLoading,
    fetchAllProperties,
    updatePropertyStatus,
    togglePropertyActive,
  } = usePropertyStore();
  const [filter, setFilter] = useState<
    "all" | "approved" | "pending" | "rejected"
  >("all");

  useEffect(() => {
    fetchAllProperties();
  }, [fetchAllProperties]);

  const filteredProperties =
    filter === "all"
      ? allProperties
      : allProperties.filter((p: Property) => p.status === filter);

  const handleApprove = (id: string) => {
    Alert.alert(
      "Approve Property",
      "Are you sure you want to approve this property?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: () => updatePropertyStatus(id, "approved"),
        },
      ],
    );
  };

  const handleReject = (id: string) => {
    Alert.alert(
      "Reject Property",
      "Are you sure you want to reject this property?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => updatePropertyStatus(id, "rejected"),
        },
      ],
    );
  };

  const handleDeactivate = (id: string) => {
    Alert.alert(
      "Deactivate Property",
      "This will hide the property from search results. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Deactivate",
          style: "destructive",
          onPress: () => togglePropertyActive(id, false),
        },
      ],
    );
  };

  const handleActivate = (id: string) => {
    Alert.alert(
      "Activate Property",
      "This will show the property in search results. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Activate",
          onPress: () => togglePropertyActive(id, true),
        },
      ],
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
        return { backgroundColor: "#DCFCE7", color: "#166534" };
      case "pending":
        return { backgroundColor: "#FEF9C3", color: "#854D0E" };
      case "rejected":
        return { backgroundColor: "#FEE2E2", color: "#991B1B" };
      default:
        return { backgroundColor: "#F3F4F6", color: "#374151" };
    }
  };

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <ScrollView
        horizontal
        style={styles.filterRow}
        showsHorizontalScrollIndicator={false}
      >
        {(["all", "approved", "pending", "rejected"] as const).map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterTab,
              filter === status && styles.filterTabActive,
            ]}
            onPress={() => setFilter(status)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === status && styles.filterTabTextActive,
              ]}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={fetchAllProperties}
          />
        }
      >
        {isLoading && allProperties.length === 0 ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : filteredProperties.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No properties found</Text>
          </View>
        ) : (
          filteredProperties.map((property: Property) => (
            <View key={property.id} style={styles.propertyCard}>
              <Image
                source={{
                  uri:
                    property.images[0] || "https://via.placeholder.com/300x200",
                }}
                style={styles.propertyImage}
                contentFit="cover"
              />
              <View style={styles.propertyInfo}>
                <View style={styles.propertyHeader}>
                  <Text style={styles.propertyTitle} numberOfLines={1}>
                    {property.title}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getStatusStyle(property.status)
                          .backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusStyle(property.status).color },
                      ]}
                    >
                      {property.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.propertyLocation}>
                  {property.location.city}, {property.location.state}
                </Text>
                <Text style={styles.propertyPrice}>
                  ${property.pricePerNight}/night
                </Text>

                <View style={styles.actions}>
                  {property.status === "pending" && (
                    <>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleApprove(property.id)}
                      >
                        <Text
                          style={[
                            styles.actionButtonText,
                            styles.approveButtonText,
                          ]}
                        >
                          Approve
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => handleReject(property.id)}
                      >
                        <Text
                          style={[
                            styles.actionButtonText,
                            styles.deleteButtonText,
                          ]}
                        >
                          Reject
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {property.status === "approved" && (
                    <TouchableOpacity
                      style={[
                        styles.actionButton,
                        property.isActive
                          ? styles.deactivateButton
                          : styles.approveButton,
                      ]}
                      onPress={() =>
                        property.isActive
                          ? handleDeactivate(property.id)
                          : handleActivate(property.id)
                      }
                    >
                      <Text
                        style={[
                          styles.actionButtonText,
                          property.isActive
                            ? styles.deactivateButtonText
                            : styles.approveButtonText,
                        ]}
                      >
                        {property.isActive ? "Deactivate" : "Activate"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

export default function PropertiesScreen() {
  const { user } = useAuthStore();

  if (user?.role === "admin") {
    return <AdminProperties />;
  }

  return <OwnerProperties />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  filterRow: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    flexGrow: 0,
    maxHeight: 60,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  filterTabActive: {
    backgroundColor: "#2563EB",
  },
  filterTabText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "500",
  },
  filterTabTextActive: {
    color: "#fff",
  },
  list: {
    flex: 1,
    padding: 16,
  },
  loader: {
    marginTop: 40,
  },
  emptyState: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  propertyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  propertyImage: {
    width: "100%",
    height: 140,
  },
  propertyInfo: {
    padding: 16,
  },
  propertyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  propertyLocation: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 4,
  },
  propertyPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2563EB",
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
  },
  deleteButtonText: {
    color: "#991B1B",
  },
  approveButton: {
    backgroundColor: "#DCFCE7",
  },
  approveButtonText: {
    color: "#166534",
  },
  deactivateButton: {
    backgroundColor: "#FEF3C7",
  },
  deactivateButtonText: {
    color: "#92400E",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabText: {
    fontSize: 28,
    color: "#fff",
    fontWeight: "300",
  },
});
