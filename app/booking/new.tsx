import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useAuthStore, useBookingStore } from "@/src/stores";
import { propertyService } from "@/src/services";
import type { Property, CreateBookingData } from "@/src/types";

export default function NewBookingScreen() {
  const { propertyId } = useLocalSearchParams<{ propertyId: string }>();
  const { user } = useAuthStore();
  const { createBooking, checkAvailability, isLoading } = useBookingStore();

  const [property, setProperty] = useState<Property | null>(null);
  const [isLoadingProperty, setIsLoadingProperty] = useState(true);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [formData, setFormData] = useState({
    checkIn: today.toISOString().split("T")[0],
    checkOut: tomorrow.toISOString().split("T")[0],
    guests: 1,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchProperty = async () => {
      if (!propertyId) {
        Alert.alert("Error", "No property selected");
        router.back();
        return;
      }
      try {
        const data = await propertyService.getPropertyById(propertyId);
        setProperty(data);
      } catch (error) {
        console.error("Failed to fetch property:", error);
        Alert.alert("Error", "Failed to load property");
        router.back();
      } finally {
        setIsLoadingProperty(false);
      }
    };
    fetchProperty();
  }, [propertyId]);

  const calculateNights = () => {
    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const calculateTotal = () => {
    if (!property) return 0;
    return calculateNights() * property.pricePerNight;
  };

  const handleCheckAvailability = async () => {
    if (!propertyId) return;

    setIsCheckingAvailability(true);
    try {
      const available = await checkAvailability(
        propertyId,
        formData.checkIn,
        formData.checkOut,
      );
      setIsAvailable(available);
      if (!available) {
        Alert.alert(
          "Not Available",
          "This property is not available for the selected dates. Please try different dates.",
        );
      }
    } catch (error) {
      Alert.alert("Error", "Failed to check availability");
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      newErrors.checkIn = "Check-in date cannot be in the past";
    }

    if (checkOut <= checkIn) {
      newErrors.checkOut = "Check-out must be after check-in";
    }

    if (formData.guests < 1) {
      newErrors.guests = "At least 1 guest is required";
    }

    if (property && formData.guests > property.capacity) {
      newErrors.guests = `Maximum ${property.capacity} guests allowed`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !property || !user || !propertyId) return;

    if (isAvailable === null) {
      Alert.alert("Check Availability", "Please check availability first");
      return;
    }

    if (!isAvailable) {
      Alert.alert(
        "Not Available",
        "Please select different dates as the property is not available",
      );
      return;
    }

    const bookingData: CreateBookingData = {
      propertyId,
      customerId: user.id,
      ownerId: property.ownerId,
      checkIn: formData.checkIn,
      checkOut: formData.checkOut,
      guests: formData.guests,
      totalPrice: calculateTotal(),
    };

    try {
      await createBooking(bookingData);
      Alert.alert("Success", "Booking request submitted successfully!", [
        { text: "OK", onPress: () => router.replace("/bookings") },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to create booking");
    }
  };

  if (isLoadingProperty) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Property not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Property Summary */}
      <View style={styles.propertyCard}>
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
          <Text style={styles.propertyPrice}>
            ${property.pricePerNight}/night
          </Text>
        </View>
      </View>

      {/* Booking Form */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Booking Details</Text>

        <View style={styles.row}>
          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Text style={styles.label}>Check-in</Text>
            <TextInput
              style={[styles.input, errors.checkIn && styles.inputError]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9CA3AF"
              value={formData.checkIn}
              onChangeText={(text) => {
                setFormData((prev) => ({ ...prev, checkIn: text }));
                setIsAvailable(null);
              }}
            />
            {errors.checkIn && (
              <Text style={styles.errorText}>{errors.checkIn}</Text>
            )}
          </View>
          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Text style={styles.label}>Check-out</Text>
            <TextInput
              style={[styles.input, errors.checkOut && styles.inputError]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#9CA3AF"
              value={formData.checkOut}
              onChangeText={(text) => {
                setFormData((prev) => ({ ...prev, checkOut: text }));
                setIsAvailable(null);
              }}
            />
            {errors.checkOut && (
              <Text style={styles.errorText}>{errors.checkOut}</Text>
            )}
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Number of Guests (Max: {property.capacity})
          </Text>
          <TextInput
            style={[styles.input, errors.guests && styles.inputError]}
            placeholder="1"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
            value={formData.guests.toString()}
            onChangeText={(text) =>
              setFormData((prev) => ({
                ...prev,
                guests: parseInt(text) || 1,
              }))
            }
          />
          {errors.guests && (
            <Text style={styles.errorText}>{errors.guests}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.availabilityButton,
            isCheckingAvailability && styles.buttonDisabled,
          ]}
          onPress={handleCheckAvailability}
          disabled={isCheckingAvailability}
        >
          <Text style={styles.availabilityButtonText}>
            {isCheckingAvailability ? "Checking..." : "Check Availability"}
          </Text>
        </TouchableOpacity>

        {isAvailable !== null && (
          <View
            style={[
              styles.availabilityStatus,
              isAvailable ? styles.availableStatus : styles.unavailableStatus,
            ]}
          >
            <Text
              style={[
                styles.availabilityStatusText,
                isAvailable
                  ? styles.availableStatusText
                  : styles.unavailableStatusText,
              ]}
            >
              {isAvailable
                ? "Available for selected dates!"
                : "Not available for selected dates"}
            </Text>
          </View>
        )}
      </View>

      {/* Price Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Price Summary</Text>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>
            ${property.pricePerNight} x {calculateNights()} nights
          </Text>
          <Text style={styles.summaryValue}>${calculateTotal()}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${calculateTotal()}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.submitButton,
          (isLoading || !isAvailable) && styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={isLoading || !isAvailable}
      >
        <Text style={styles.submitButtonText}>
          {isLoading ? "Submitting..." : "Confirm Booking"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Your booking request will be sent to the property owner for approval.
      </Text>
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
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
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
  propertyPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2563EB",
  },
  formCard: {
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
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#111827",
    backgroundColor: "#fff",
  },
  inputError: {
    borderColor: "#EF4444",
  },
  availabilityButton: {
    backgroundColor: "#F3F4F6",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  availabilityButtonText: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  availabilityStatus: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  availableStatus: {
    backgroundColor: "#DCFCE7",
  },
  unavailableStatus: {
    backgroundColor: "#FEE2E2",
  },
  availabilityStatusText: {
    fontSize: 14,
    fontWeight: "500",
  },
  availableStatusText: {
    color: "#166534",
  },
  unavailableStatusText: {
    color: "#991B1B",
  },
  summaryCard: {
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
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  summaryValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 8,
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
  submitButton: {
    backgroundColor: "#2563EB",
    marginHorizontal: 16,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    alignSelf: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  disclaimer: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 12,
    margin: 16,
    marginBottom: 32,
  },
});
