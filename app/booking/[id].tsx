import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useAuthStore, useBookingStore } from "@/src/stores";
import { bookingService, propertyService } from "@/src/services";
import type { Booking, Property } from "@/src/types";

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { cancelBooking, acceptBooking, rejectBooking } = useBookingStore();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const bookingData = await bookingService.getBookingById(id);
        if (!bookingData) {
          Alert.alert("Error", "Booking not found");
          setIsLoading(false);
          return;
        }
        setBooking(bookingData);

        const propertyData = await propertyService.getPropertyById(
          bookingData.propertyId,
        );
        setProperty(propertyData);
      } catch (error) {
        console.error("Failed to fetch booking:", error);
        Alert.alert("Error", "Failed to load booking details");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleCancel = () => {
    if (!id) return;
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            await cancelBooking(id);
            router.back();
          },
        },
      ],
    );
  };

  const handleAccept = () => {
    if (!id) return;
    Alert.alert("Accept Booking", "Confirm this booking?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: async () => {
          await acceptBooking(id);
          setBooking((prev) =>
            prev ? { ...prev, status: "confirmed" } : null,
          );
        },
      },
    ]);
  };

  const handleReject = () => {
    if (!id) return;
    Alert.alert(
      "Reject Booking",
      "Are you sure you want to reject this booking?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: async () => {
            await rejectBooking(id);
            setBooking((prev) =>
              prev ? { ...prev, status: "rejected" } : null,
            );
          },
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

  const calculateNights = () => {
    if (!booking) return 0;
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    const diffTime = checkOut.getTime() - checkIn.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Booking not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Status Banner */}
      <View
        style={[
          styles.statusBanner,
          { backgroundColor: getStatusStyle(booking.status).backgroundColor },
        ]}
      >
        <Text
          style={[
            styles.statusBannerText,
            { color: getStatusStyle(booking.status).color },
          ]}
        >
          Booking{" "}
          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
        </Text>
      </View>

      {/* Property Card */}
      {property && (
        <TouchableOpacity
          style={styles.propertyCard}
          onPress={() => router.push(`/property/${property.id}`)}
        >
          <Image
            source={{
              uri: property.images[0] || "https://via.placeholder.com/300x200",
            }}
            style={styles.propertyImage}
            contentFit="cover"
          />
          <View style={styles.propertyInfo}>
            <Text style={styles.propertyTitle}>{property.title}</Text>
            <Text style={styles.propertyLocation}>
              {property.location.city}, {property.location.state}
            </Text>
            <Text style={styles.viewProperty}>View Property Details →</Text>
          </View>
        </TouchableOpacity>
      )}

      {/* Booking Details */}
      <View style={styles.detailsCard}>
        <Text style={styles.sectionTitle}>Booking Details</Text>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Booking ID</Text>
          <Text style={styles.detailValue}>{booking.id}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Check-in</Text>
          <Text style={styles.detailValue}>
            {new Date(booking.checkIn).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Check-out</Text>
          <Text style={styles.detailValue}>
            {new Date(booking.checkOut).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Duration</Text>
          <Text style={styles.detailValue}>{calculateNights()} nights</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Guests</Text>
          <Text style={styles.detailValue}>{booking.guests}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Booked On</Text>
          <Text style={styles.detailValue}>
            {new Date(booking.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>

      {/* Price Summary */}
      <View style={styles.priceCard}>
        <Text style={styles.sectionTitle}>Price Summary</Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>
            {property?.pricePerNight
              ? `$${property.pricePerNight} x ${calculateNights()} nights`
              : `${calculateNights()} nights`}
          </Text>
          <Text style={styles.priceValue}>${booking.totalPrice}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.priceRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${booking.totalPrice}</Text>
        </View>
      </View>

      {/* Actions */}
      {user?.role === "customer" && booking.status === "pending" && (
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelButtonText}>Cancel Booking</Text>
        </TouchableOpacity>
      )}

      {user?.role === "owner" && booking.status === "pending" && (
        <View style={styles.ownerActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={handleAccept}
          >
            <Text style={styles.acceptButtonText}>Accept Booking</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={handleReject}
          >
            <Text style={styles.rejectButtonText}>Reject Booking</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: "#374151",
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  statusBanner: {
    padding: 16,
    alignItems: "center",
  },
  statusBannerText: {
    fontSize: 16,
    fontWeight: "600",
  },
  propertyCard: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  propertyImage: {
    width: "100%",
    height: 150,
  },
  propertyInfo: {
    padding: 16,
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  propertyLocation: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 8,
  },
  viewProperty: {
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "500",
  },
  detailsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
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
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  priceCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  priceLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  priceValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2563EB",
  },
  cancelButton: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#991B1B",
    fontSize: 16,
    fontWeight: "600",
  },
  ownerActions: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 16,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  acceptButton: {
    backgroundColor: "#DCFCE7",
  },
  acceptButtonText: {
    color: "#166534",
    fontSize: 16,
    fontWeight: "600",
  },
  rejectButton: {
    backgroundColor: "#FEE2E2",
  },
  rejectButtonText: {
    color: "#991B1B",
    fontSize: 16,
    fontWeight: "600",
  },
  bottomSpacer: {
    height: 32,
  },
});
