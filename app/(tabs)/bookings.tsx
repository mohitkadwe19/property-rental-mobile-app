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
import { router } from "expo-router";
import { useAuthStore, useBookingStore, usePropertyStore } from "@/src/stores";
import type { Booking, Property } from "@/src/types";

export default function BookingsScreen() {
  const { user } = useAuthStore();
  const {
    customerBookings,
    ownerBookings,
    allBookings,
    isLoading,
    fetchCustomerBookings,
    fetchOwnerBookings,
    fetchAllBookings,
    cancelBooking,
    acceptBooking,
    rejectBooking,
  } = useBookingStore();
  const { properties, allProperties, fetchProperties, fetchAllProperties } =
    usePropertyStore();

  const [filter, setFilter] = useState<
    "all" | "pending" | "confirmed" | "cancelled"
  >("all");

  useEffect(() => {
    if (user?.role === "customer") {
      fetchCustomerBookings(user.id);
      fetchProperties();
    } else if (user?.role === "owner") {
      fetchOwnerBookings(user.id);
      fetchProperties();
    } else if (user?.role === "admin") {
      fetchAllBookings();
      fetchAllProperties();
    }
  }, [
    user,
    fetchCustomerBookings,
    fetchOwnerBookings,
    fetchAllBookings,
    fetchProperties,
    fetchAllProperties,
  ]);

  const getBookings = () => {
    switch (user?.role) {
      case "customer":
        return customerBookings;
      case "owner":
        return ownerBookings;
      case "admin":
        return allBookings;
      default:
        return [];
    }
  };

  const getPropertyForBooking = (propertyId: string): Property | undefined => {
    if (user?.role === "admin") {
      return allProperties.find((p) => p.id === propertyId);
    }
    return properties.find((p) => p.id === propertyId);
  };

  const bookings = getBookings();
  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter((b: Booking) => b.status === filter);

  const handleRefresh = () => {
    if (user?.role === "customer") {
      fetchCustomerBookings(user.id);
    } else if (user?.role === "owner") {
      fetchOwnerBookings(user.id);
    } else if (user?.role === "admin") {
      fetchAllBookings();
    }
  };

  const handleCancel = (id: string) => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => cancelBooking(id),
        },
      ],
    );
  };

  const handleAccept = (id: string) => {
    Alert.alert("Accept Booking", "Confirm this booking?", [
      { text: "Cancel", style: "cancel" },
      { text: "Accept", onPress: () => acceptBooking(id) },
    ]);
  };

  const handleReject = (id: string) => {
    Alert.alert(
      "Reject Booking",
      "Are you sure you want to reject this booking?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => rejectBooking(id),
        },
      ],
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "confirmed":
        return { backgroundColor: "#DCFCE7", color: "#166534" };
      case "pending":
        return { backgroundColor: "#FEF9C3", color: "#854D0E" };
      case "cancelled":
        return { backgroundColor: "#F3F4F6", color: "#374151" };
      case "rejected":
        return { backgroundColor: "#FEE2E2", color: "#991B1B" };
      case "completed":
        return { backgroundColor: "#DBEAFE", color: "#1E40AF" };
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
        {(["all", "pending", "confirmed", "cancelled"] as const).map(
          (status) => (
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
          ),
        )}
      </ScrollView>

      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
      >
        {isLoading && bookings.length === 0 ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : filteredBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No bookings found</Text>
            {user?.role === "customer" && (
              <TouchableOpacity
                style={styles.browseButton}
                onPress={() => router.push("/search")}
              >
                <Text style={styles.browseButtonText}>Browse Properties</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredBookings.map((booking: Booking) => {
            const property = getPropertyForBooking(booking.propertyId);
            return (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingCard}
                onPress={() => router.push(`/booking/${booking.id}`)}
              >
                <View style={styles.bookingHeader}>
                  <Text style={styles.propertyTitle} numberOfLines={1}>
                    {property?.title || "Property"}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getStatusStyle(booking.status)
                          .backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusStyle(booking.status).color },
                      ]}
                    >
                      {booking.status}
                    </Text>
                  </View>
                </View>

                {property && (
                  <Text style={styles.propertyLocation}>
                    {property.location.city}, {property.location.state}
                  </Text>
                )}

                <View style={styles.bookingDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Check-in:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(booking.checkIn).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Check-out:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(booking.checkOut).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Guests:</Text>
                    <Text style={styles.detailValue}>{booking.guests}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total:</Text>
                    <Text style={[styles.detailValue, styles.priceValue]}>
                      ${booking.totalPrice}
                    </Text>
                  </View>
                </View>

                {/* Actions based on role and status */}
                {user?.role === "customer" && booking.status === "pending" && (
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => handleCancel(booking.id)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel Booking</Text>
                  </TouchableOpacity>
                )}

                {user?.role === "owner" && booking.status === "pending" && (
                  <View style={styles.ownerActions}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={() => handleAccept(booking.id)}
                    >
                      <Text style={styles.acceptButtonText}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => handleReject(booking.id)}
                    >
                      <Text style={styles.rejectButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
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
  browseButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookingHeader: {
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
    marginBottom: 12,
  },
  bookingDetails: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  detailValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  priceValue: {
    color: "#2563EB",
    fontWeight: "600",
  },
  cancelButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#991B1B",
    fontSize: 14,
    fontWeight: "600",
  },
  ownerActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  acceptButton: {
    backgroundColor: "#DCFCE7",
  },
  acceptButtonText: {
    color: "#166534",
    fontSize: 14,
    fontWeight: "600",
  },
  rejectButton: {
    backgroundColor: "#FEE2E2",
  },
  rejectButtonText: {
    color: "#991B1B",
    fontSize: 14,
    fontWeight: "600",
  },
});
