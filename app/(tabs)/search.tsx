import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { usePropertyStore } from "@/src/stores";
import type {
  Property,
  SearchFilters,
  PropertyType,
  Amenity,
} from "@/src/types";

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

export default function SearchScreen() {
  const {
    properties,
    isLoading,
    isLoadingMore,
    hasMore,
    totalProperties,
    fetchProperties,
    loadMoreProperties,
    filters,
    setFilters,
  } = usePropertyStore();
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState<SearchFilters>({
    location: "",
    checkIn: undefined,
    checkOut: undefined,
    minPrice: undefined,
    maxPrice: undefined,
    guests: undefined,
    propertyType: undefined,
    amenities: [],
  });

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleSearch = useCallback(() => {
    setFilters(localFilters);
    fetchProperties(localFilters);
    setShowFilters(false);
  }, [localFilters, setFilters, fetchProperties]);

  const handleClearFilters = () => {
    const emptyFilters: SearchFilters = {};
    setLocalFilters({
      location: "",
      checkIn: undefined,
      checkOut: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      guests: undefined,
      propertyType: undefined,
      amenities: [],
    });
    setFilters(emptyFilters);
    fetchProperties(emptyFilters);
  };

  const toggleAmenity = (amenity: Amenity) => {
    setLocalFilters((prev) => {
      const current = prev.amenities || [];
      if (current.includes(amenity)) {
        return { ...prev, amenities: current.filter((a) => a !== amenity) };
      }
      return { ...prev, amenities: [...current, amenity] };
    });
  };

  const activeFiltersCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== "" && (!Array.isArray(v) || v.length > 0),
  ).length;

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by city..."
          placeholderTextColor="#9CA3AF"
          value={localFilters.location}
          onChangeText={(text) =>
            setLocalFilters((prev) => ({ ...prev, location: text }))
          }
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Text style={styles.filterButtonText}>
            Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <ScrollView style={styles.filtersPanel}>
          {/* Date Range */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Dates</Text>
            <View style={styles.priceRow}>
              <View style={styles.dateInputContainer}>
                <Text style={styles.dateLabel}>Check-in</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  value={localFilters.checkIn || ""}
                  onChangeText={(text) =>
                    setLocalFilters((prev) => ({
                      ...prev,
                      checkIn: text || undefined,
                    }))
                  }
                />
              </View>
              <Text style={styles.priceSeparator}>→</Text>
              <View style={styles.dateInputContainer}>
                <Text style={styles.dateLabel}>Check-out</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  value={localFilters.checkOut || ""}
                  onChangeText={(text) =>
                    setLocalFilters((prev) => ({
                      ...prev,
                      checkOut: text || undefined,
                    }))
                  }
                />
              </View>
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Price Range</Text>
            <View style={styles.priceRow}>
              <TextInput
                style={styles.priceInput}
                placeholder="Min"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={localFilters.minPrice?.toString() || ""}
                onChangeText={(text) =>
                  setLocalFilters((prev) => ({
                    ...prev,
                    minPrice: text ? parseInt(text) : undefined,
                  }))
                }
              />
              <Text style={styles.priceSeparator}>-</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="Max"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={localFilters.maxPrice?.toString() || ""}
                onChangeText={(text) =>
                  setLocalFilters((prev) => ({
                    ...prev,
                    maxPrice: text ? parseInt(text) : undefined,
                  }))
                }
              />
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Guests</Text>
            <TextInput
              style={styles.input}
              placeholder="Number of guests"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              value={localFilters.guests?.toString() || ""}
              onChangeText={(text) =>
                setLocalFilters((prev) => ({
                  ...prev,
                  guests: text ? parseInt(text) : undefined,
                }))
              }
            />
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Property Type</Text>
            <View style={styles.typeGrid}>
              {PROPERTY_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    localFilters.propertyType === type &&
                      styles.typeButtonActive,
                  ]}
                  onPress={() =>
                    setLocalFilters((prev) => ({
                      ...prev,
                      propertyType:
                        prev.propertyType === type ? undefined : type,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      localFilters.propertyType === type &&
                        styles.typeButtonTextActive,
                    ]}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Amenities</Text>
            <View style={styles.amenitiesGrid}>
              {AMENITIES.map((amenity) => (
                <TouchableOpacity
                  key={amenity}
                  style={[
                    styles.amenityButton,
                    localFilters.amenities?.includes(amenity) &&
                      styles.amenityButtonActive,
                  ]}
                  onPress={() => toggleAmenity(amenity)}
                >
                  <Text
                    style={[
                      styles.amenityButtonText,
                      localFilters.amenities?.includes(amenity) &&
                        styles.amenityButtonTextActive,
                    ]}
                  >
                    {amenity.charAt(0).toUpperCase() + amenity.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterActions}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearFilters}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyButton} onPress={handleSearch}>
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Results */}
      <ScrollView
        style={styles.results}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => fetchProperties(filters)}
          />
        }
      >
        {isLoading && properties.length === 0 ? (
          <ActivityIndicator style={styles.loader} />
        ) : properties.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No properties found</Text>
            <Text style={styles.emptySubtext}>
              Try adjusting your search filters
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.resultCount}>
              Showing {properties.length} of {totalProperties} properties
            </Text>
            {properties.map((property: Property) => (
              <TouchableOpacity
                key={property.id}
                style={styles.propertyCard}
                onPress={() => router.push(`/property/${property.id}`)}
              >
                <Image
                  source={{
                    uri:
                      property.images[0] ||
                      "https://via.placeholder.com/300x200",
                  }}
                  style={styles.propertyImage}
                  contentFit="cover"
                />
                <View style={styles.propertyInfo}>
                  <Text style={styles.propertyTitle}>{property.title}</Text>
                  <Text style={styles.propertyLocation}>
                    {property.location.city}, {property.location.state}
                  </Text>
                  <View style={styles.propertyDetails}>
                    <Text style={styles.propertyDetail}>
                      {property.bedrooms} bed · {property.bathrooms} bath ·{" "}
                      {property.capacity} guests
                    </Text>
                  </View>
                  <Text style={styles.propertyPrice}>
                    ${property.pricePerNight}/night
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
            {hasMore && (
              <TouchableOpacity
                style={styles.loadMoreButton}
                onPress={loadMoreProperties}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.loadMoreButtonText}>Load More</Text>
                )}
              </TouchableOpacity>
            )}
          </>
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
  searchBar: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    gap: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#111827",
  },
  filterButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: "center",
  },
  filterButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  filtersPanel: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    maxHeight: 400,
    padding: 16,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "600",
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
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateInputContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  priceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#111827",
  },
  priceSeparator: {
    color: "#6B7280",
    fontSize: 16,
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
  filterActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  clearButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    alignItems: "center",
  },
  clearButtonText: {
    color: "#374151",
    fontWeight: "600",
  },
  applyButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#2563EB",
    alignItems: "center",
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  results: {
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
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#6B7280",
  },
  resultCount: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 16,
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
    height: 160,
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
  propertyDetails: {
    marginBottom: 8,
  },
  propertyDetail: {
    fontSize: 14,
    color: "#6B7280",
  },
  propertyPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2563EB",
  },
  loadMoreButton: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  loadMoreButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
