import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { usePropertyStore } from "@/src/stores";
import { propertyService } from "@/src/services";
import type { Property, PropertyType, Amenity } from "@/src/types";

const PROPERTY_TYPES: PropertyType[] = [
  "apartment",
  "house",
  "villa",
  "condo",
  "cabin",
];

const AMENITIES: Amenity[] = [
  "wifi",
  "parking",
  "pool",
  "gym",
  "ac",
  "heating",
  "kitchen",
  "tv",
  "washer",
  "dryer",
];

export default function EditPropertyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { updateProperty, isLoading: isUpdating } = usePropertyStore();
  const [isLoading, setIsLoading] = useState(true);
  const [property, setProperty] = useState<Property | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    propertyType: "apartment" as PropertyType,
    pricePerNight: 0,
    bedrooms: 1,
    bathrooms: 1,
    capacity: 1,
    amenities: [] as Amenity[],
    images: [] as string[],
    location: {
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "USA",
    },
    availability: {
      startDate: "",
      endDate: "",
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) return;
      try {
        const data = await propertyService.getPropertyById(id);
        if (!data) {
          Alert.alert("Error", "Property not found");
          router.back();
          return;
        }
        setProperty(data);
        setFormData({
          title: data.title,
          description: data.description,
          propertyType: data.propertyType,
          pricePerNight: data.pricePerNight,
          bedrooms: data.bedrooms,
          bathrooms: data.bathrooms,
          capacity: data.capacity,
          amenities: data.amenities,
          images: data.images,
          location: data.location,
          availability: data.availability || { startDate: "", endDate: "" },
        });
      } catch (error) {
        console.error("Failed to fetch property:", error);
        Alert.alert("Error", "Failed to load property");
        router.back();
      } finally {
        setIsLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const updateLocation = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      location: { ...prev.location, [field]: value },
    }));
  };

  const updateAvailability = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      availability: { ...prev.availability, [field]: value },
    }));
  };

  const toggleAmenity = (amenity: Amenity) => {
    setFormData((prev) => {
      if (prev.amenities.includes(amenity)) {
        return {
          ...prev,
          amenities: prev.amenities.filter((a) => a !== amenity),
        };
      }
      return { ...prev, amenities: [...prev.amenities, amenity] };
    });
  };

  const addImage = () => {
    if (imageUrl.trim()) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, imageUrl.trim()],
      }));
      setImageUrl("");
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    if (formData.pricePerNight <= 0)
      newErrors.pricePerNight = "Price must be greater than 0";
    if (!formData.location.address.trim())
      newErrors.address = "Address is required";
    if (!formData.location.city.trim()) newErrors.city = "City is required";
    if (!formData.location.state.trim()) newErrors.state = "State is required";
    if (!formData.location.zipCode.trim())
      newErrors.zipCode = "Zip code is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !id) return;

    try {
      await updateProperty(id, formData);
      Alert.alert("Success", "Property updated successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to update property");
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.form}>
          {/* Basic Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={[styles.input, errors.title && styles.inputError]}
                placeholder="Property title"
                placeholderTextColor="#9CA3AF"
                value={formData.title}
                onChangeText={(text) => updateField("title", text)}
              />
              {errors.title && (
                <Text style={styles.errorText}>{errors.title}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  errors.description && styles.inputError,
                ]}
                placeholder="Describe your property"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={4}
                value={formData.description}
                onChangeText={(text) => updateField("description", text)}
              />
              {errors.description && (
                <Text style={styles.errorText}>{errors.description}</Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Property Type</Text>
              <View style={styles.typeGrid}>
                {PROPERTY_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeButton,
                      formData.propertyType === type && styles.typeButtonActive,
                    ]}
                    onPress={() => updateField("propertyType", type)}
                  >
                    <Text
                      style={[
                        styles.typeButtonText,
                        formData.propertyType === type &&
                          styles.typeButtonTextActive,
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Price/Night ($)</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.pricePerNight && styles.inputError,
                  ]}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={formData.pricePerNight.toString()}
                  onChangeText={(text) =>
                    updateField("pricePerNight", parseInt(text) || 0)
                  }
                />
              </View>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Max Guests</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={formData.capacity.toString()}
                  onChangeText={(text) =>
                    updateField("capacity", parseInt(text) || 1)
                  }
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Bedrooms</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={formData.bedrooms.toString()}
                  onChangeText={(text) =>
                    updateField("bedrooms", parseInt(text) || 1)
                  }
                />
              </View>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Bathrooms</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={formData.bathrooms.toString()}
                  onChangeText={(text) =>
                    updateField("bathrooms", parseInt(text) || 1)
                  }
                />
              </View>
            </View>
          </View>

          {/* Location */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Address</Text>
              <TextInput
                style={[styles.input, errors.address && styles.inputError]}
                placeholder="Street address"
                placeholderTextColor="#9CA3AF"
                value={formData.location.address}
                onChangeText={(text) => updateLocation("address", text)}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>City</Text>
                <TextInput
                  style={[styles.input, errors.city && styles.inputError]}
                  placeholder="City"
                  placeholderTextColor="#9CA3AF"
                  value={formData.location.city}
                  onChangeText={(text) => updateLocation("city", text)}
                />
              </View>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>State</Text>
                <TextInput
                  style={[styles.input, errors.state && styles.inputError]}
                  placeholder="State"
                  placeholderTextColor="#9CA3AF"
                  value={formData.location.state}
                  onChangeText={(text) => updateLocation("state", text)}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Zip Code</Text>
              <TextInput
                style={[styles.input, errors.zipCode && styles.inputError]}
                placeholder="Zip code"
                placeholderTextColor="#9CA3AF"
                value={formData.location.zipCode}
                onChangeText={(text) => updateLocation("zipCode", text)}
              />
            </View>
          </View>

          {/* Availability */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Availability</Text>
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Available From</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  value={formData.availability.startDate}
                  onChangeText={(text) => updateAvailability("startDate", text)}
                />
              </View>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={styles.label}>Available Until</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  value={formData.availability.endDate}
                  onChangeText={(text) => updateAvailability("endDate", text)}
                />
              </View>
            </View>
          </View>

          {/* Amenities */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenitiesGrid}>
              {AMENITIES.map((amenity) => (
                <TouchableOpacity
                  key={amenity}
                  style={[
                    styles.amenityButton,
                    formData.amenities.includes(amenity) &&
                      styles.amenityButtonActive,
                  ]}
                  onPress={() => toggleAmenity(amenity)}
                >
                  <Text
                    style={[
                      styles.amenityButtonText,
                      formData.amenities.includes(amenity) &&
                        styles.amenityButtonTextActive,
                    ]}
                  >
                    {amenity.charAt(0).toUpperCase() + amenity.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Images */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Images</Text>

            {formData.images.length > 0 && (
              <View style={styles.imageList}>
                {formData.images.map((url, index) => (
                  <View key={index} style={styles.imageItem}>
                    <Text style={styles.imageUrl} numberOfLines={1}>
                      {url}
                    </Text>
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <Text style={styles.removeImageText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Add Image URL</Text>
              <View style={styles.imageInputRow}>
                <TextInput
                  style={[styles.input, styles.imageInput]}
                  placeholder="Enter image URL"
                  placeholderTextColor="#9CA3AF"
                  value={imageUrl}
                  onChangeText={setImageUrl}
                />
                <TouchableOpacity
                  style={styles.addImageButton}
                  onPress={addImage}
                >
                  <Text style={styles.addImageText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              isUpdating && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isUpdating}
          >
            <Text style={styles.submitButtonText}>
              {isUpdating ? "Updating..." : "Update Property"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 16,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 16,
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
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  typeButtonActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  typeButtonText: {
    fontSize: 14,
    color: "#374151",
  },
  typeButtonTextActive: {
    color: "#fff",
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  amenityButtonActive: {
    backgroundColor: "#DBEAFE",
    borderColor: "#2563EB",
  },
  amenityButtonText: {
    fontSize: 12,
    color: "#374151",
  },
  amenityButtonTextActive: {
    color: "#2563EB",
  },
  imageList: {
    marginBottom: 16,
  },
  imageItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  imageUrl: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
  },
  removeImageButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  removeImageText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "500",
  },
  imageInputRow: {
    flexDirection: "row",
    gap: 8,
  },
  imageInput: {
    flex: 1,
  },
  addImageButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: "center",
  },
  addImageText: {
    color: "#fff",
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: "center",
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
