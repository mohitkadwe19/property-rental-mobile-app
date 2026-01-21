import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useAuthStore, usePropertyStore, useBookingStore } from "@/src/stores";
import { userService } from "@/src/services";
import type { Property, Booking } from "@/src/types";

// Customer Home Screen
function CustomerHome() {
  const { properties, isLoading, fetchProperties } = usePropertyStore();

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const featuredProperties = properties.slice(0, 6);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={fetchProperties} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Find Your Perfect Stay</Text>
        <Text style={styles.subtitle}>
          Browse available properties for your next trip
        </Text>
      </View>

      <TouchableOpacity
        style={styles.searchBox}
        onPress={() => router.push("/search")}
      >
        <Text style={styles.searchPlaceholder}>Search properties...</Text>
      </TouchableOpacity>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Featured Properties</Text>
        {isLoading && properties.length === 0 ? (
          <ActivityIndicator style={styles.loader} />
        ) : featuredProperties.length === 0 ? (
          <Text style={styles.emptyText}>No properties available</Text>
        ) : (
          featuredProperties.map((property: Property) => (
            <TouchableOpacity
              key={property.id}
              style={styles.propertyCard}
              onPress={() => router.push(`/property/${property.id}`)}
            >
              <Image
                source={{
                  uri:
                    property.images[0] || "https://via.placeholder.com/300x200",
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
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

// Owner Dashboard
function OwnerDashboard() {
  const { user } = useAuthStore();
  const {
    ownerProperties,
    isLoading: propLoading,
    fetchOwnerProperties,
  } = usePropertyStore();
  const {
    ownerBookings,
    isLoading: bookLoading,
    fetchOwnerBookings,
  } = useBookingStore();

  useEffect(() => {
    if (user?.id) {
      fetchOwnerProperties(user.id);
      fetchOwnerBookings(user.id);
    }
  }, [user?.id, fetchOwnerProperties, fetchOwnerBookings]);

  const stats = {
    totalProperties: ownerProperties.length,
    activeProperties: ownerProperties.filter(
      (p: Property) => p.status === "approved" && p.isActive,
    ).length,
    pendingApproval: ownerProperties.filter(
      (p: Property) => p.status === "pending",
    ).length,
    pendingBookings: ownerBookings.filter(
      (b: Booking) => b.status === "pending",
    ).length,
    totalEarnings: ownerBookings
      .filter(
        (b: Booking) => b.status === "confirmed" || b.status === "completed",
      )
      .reduce((sum: number, b: Booking) => sum + b.totalPrice, 0),
  };

  const pendingBookingsList = ownerBookings
    .filter((b: Booking) => b.status === "pending")
    .slice(0, 3);

  const recentProperties = ownerProperties.slice(0, 3);

  const isLoading = propLoading || bookLoading;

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
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => {
            if (user?.id) {
              fetchOwnerProperties(user.id);
              fetchOwnerBookings(user.id);
            }
          }}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Owner Dashboard</Text>
        <Text style={styles.subtitle}>Welcome back, {user?.name}</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalProperties}</Text>
          <Text style={styles.statLabel}>Total Properties</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#16A34A" }]}>
            {stats.activeProperties}
          </Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#CA8A04" }]}>
            {stats.pendingApproval}
          </Text>
          <Text style={styles.statLabel}>Pending Approval</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#2563EB" }]}>
            {stats.pendingBookings}
          </Text>
          <Text style={styles.statLabel}>Booking Requests</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#16A34A" }]}>
            ${stats.totalEarnings.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total Earnings</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/property/new")}
      >
        <Text style={styles.addButtonText}>+ Add New Property</Text>
      </TouchableOpacity>

      {/* Recent Booking Requests */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Booking Requests</Text>
          {stats.pendingBookings > 0 && (
            <TouchableOpacity onPress={() => router.push("/bookings")}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          )}
        </View>
        {pendingBookingsList.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyCardText}>
              No pending booking requests
            </Text>
          </View>
        ) : (
          pendingBookingsList.map((booking: Booking) => (
            <TouchableOpacity
              key={booking.id}
              style={styles.bookingCard}
              onPress={() => router.push(`/booking/${booking.id}`)}
            >
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingGuest}>Guest Booking</Text>
                <Text style={styles.bookingDates}>
                  {new Date(booking.checkIn).toLocaleDateString()} -{" "}
                  {new Date(booking.checkOut).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.bookingAmount}>
                <Text style={styles.bookingPrice}>${booking.totalPrice}</Text>
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingBadgeText}>Pending</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>

      {/* Your Properties */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Properties</Text>
          {ownerProperties.length > 0 && (
            <TouchableOpacity onPress={() => router.push("/properties")}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          )}
        </View>
        {recentProperties.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyCardText}>No properties yet</Text>
            <Text style={styles.emptyCardSubtext}>
              Add your first property to start earning
            </Text>
          </View>
        ) : (
          recentProperties.map((property: Property) => (
            <TouchableOpacity
              key={property.id}
              style={styles.propertyListCard}
              onPress={() => router.push(`/property/${property.id}`)}
            >
              <View style={styles.propertyListInfo}>
                <Text style={styles.propertyListTitle} numberOfLines={1}>
                  {property.title}
                </Text>
                <Text style={styles.propertyListLocation}>
                  {property.location.city}, {property.location.state}
                </Text>
              </View>
              <View style={styles.propertyListRight}>
                <Text style={styles.propertyListPrice}>
                  ${property.pricePerNight}/night
                </Text>
                <View
                  style={[
                    styles.propertyStatusBadge,
                    {
                      backgroundColor: getStatusStyle(property.status)
                        .backgroundColor,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.propertyStatusText,
                      { color: getStatusStyle(property.status).color },
                    ]}
                  >
                    {property.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

// Admin Dashboard
function AdminDashboard() {
  const {
    allProperties,
    isLoading: propLoading,
    fetchAllProperties,
  } = usePropertyStore();
  const {
    allBookings,
    isLoading: bookLoading,
    fetchAllBookings,
  } = useBookingStore();
  const [totalUsers, setTotalUsers] = useState(0);

  const fetchUsers = async () => {
    try {
      const users = await userService.getAllUsers();
      setTotalUsers(users.length);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  useEffect(() => {
    fetchAllProperties();
    fetchAllBookings();
    fetchUsers();
  }, [fetchAllProperties, fetchAllBookings]);

  const stats = {
    totalProperties: allProperties.length,
    pendingApproval: allProperties.filter(
      (p: Property) => p.status === "pending",
    ).length,
    totalBookings: allBookings.length,
    totalUsers: totalUsers,
    totalRevenue: allBookings
      .filter(
        (b: Booking) => b.status === "confirmed" || b.status === "completed",
      )
      .reduce((sum: number, b: Booking) => sum + b.totalPrice, 0),
  };

  // Calculate popular properties (by booking count)
  const propertyBookingCounts = allBookings.reduce(
    (acc: Record<string, number>, booking: Booking) => {
      acc[booking.propertyId] = (acc[booking.propertyId] || 0) + 1;
      return acc;
    },
    {},
  );

  const popularProperties = allProperties
    .map((property: Property) => ({
      ...property,
      bookingCount: propertyBookingCounts[property.id] || 0,
    }))
    .filter((p) => p.bookingCount > 0)
    .sort((a, b) => b.bookingCount - a.bookingCount)
    .slice(0, 5);

  // Calculate booking trends (last 6 months)
  const getMonthKey = (date: string) => {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };

  const monthlyBookings = allBookings.reduce(
    (acc: Record<string, number>, booking: Booking) => {
      const monthKey = getMonthKey(booking.createdAt);
      acc[monthKey] = (acc[monthKey] || 0) + 1;
      return acc;
    },
    {},
  );

  const sortedMonths = Object.keys(monthlyBookings).sort().slice(-6);
  const maxBookings = Math.max(...sortedMonths.map((m) => monthlyBookings[m]));

  const isLoading = propLoading || bookLoading;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => {
            fetchAllProperties();
            fetchAllBookings();
            fetchUsers();
          }}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <Text style={styles.subtitle}>Platform Overview</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalProperties}</Text>
          <Text style={styles.statLabel}>Total Properties</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#CA8A04" }]}>
            {stats.pendingApproval}
          </Text>
          <Text style={styles.statLabel}>Pending Approval</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#7C3AED" }]}>
            {stats.totalUsers}
          </Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#2563EB" }]}>
            {stats.totalBookings}
          </Text>
          <Text style={styles.statLabel}>Total Bookings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: "#16A34A" }]}>
            ${stats.totalRevenue.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total Revenue</Text>
        </View>
      </View>

      {/* Popular Properties */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Properties</Text>
        {popularProperties.length === 0 ? (
          <Text style={styles.emptyText}>No booking data yet</Text>
        ) : (
          popularProperties.map(
            (property: Property & { bookingCount: number }, index: number) => (
              <View key={property.id} style={styles.popularItem}>
                <Text style={styles.popularRank}>#{index + 1}</Text>
                <View style={styles.popularInfo}>
                  <Text style={styles.popularTitle} numberOfLines={1}>
                    {property.title}
                  </Text>
                  <Text style={styles.popularLocation}>
                    {property.location.city}, {property.location.state}
                  </Text>
                </View>
                <View style={styles.popularStats}>
                  <Text style={styles.popularCount}>
                    {property.bookingCount}
                  </Text>
                  <Text style={styles.popularLabel}>bookings</Text>
                </View>
              </View>
            ),
          )
        )}
      </View>

      {/* Booking Trends */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Booking Trends</Text>
        {sortedMonths.length === 0 ? (
          <Text style={styles.emptyText}>No booking data yet</Text>
        ) : (
          <View style={styles.trendsContainer}>
            {sortedMonths.map((month) => {
              const count = monthlyBookings[month];
              const barHeight =
                maxBookings > 0 ? (count / maxBookings) * 100 : 0;
              const monthName = new Date(month + "-01").toLocaleDateString(
                "en-US",
                { month: "short", year: "2-digit" },
              );
              return (
                <View key={month} style={styles.trendItem}>
                  <Text style={styles.trendCount}>{count}</Text>
                  <View style={styles.trendBarContainer}>
                    <View
                      style={[styles.trendBar, { height: `${barHeight}%` }]}
                    />
                  </View>
                  <Text style={styles.trendMonth}>{monthName}</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

export default function HomeScreen() {
  const { user } = useAuthStore();

  if (user?.role === "owner") {
    return <OwnerDashboard />;
  }

  if (user?.role === "admin") {
    return <AdminDashboard />;
  }

  return <CustomerHome />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#6B7280",
  },
  searchBox: {
    margin: 16,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  searchPlaceholder: {
    color: "#9CA3AF",
    fontSize: 16,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#111827",
  },
  loader: {
    marginTop: 20,
  },
  emptyText: {
    color: "#6B7280",
    textAlign: "center",
    marginTop: 20,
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
    height: 180,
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 8,
    gap: 8,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    maxWidth: "48%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    margin: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: "#6B7280",
  },
  addButton: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: "#2563EB",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignSelf: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  popularItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  popularRank: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2563EB",
    width: 32,
  },
  popularInfo: {
    flex: 1,
    marginHorizontal: 8,
  },
  popularTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  popularLocation: {
    fontSize: 12,
    color: "#6B7280",
  },
  popularStats: {
    alignItems: "center",
  },
  popularCount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#16A34A",
  },
  popularLabel: {
    fontSize: 10,
    color: "#6B7280",
  },
  trendsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    height: 150,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    gap: 24,
  },
  trendItem: {
    alignItems: "center",
    minWidth: 50,
  },
  trendCount: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  trendBarContainer: {
    width: 32,
    height: 80,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  trendBar: {
    width: "100%",
    backgroundColor: "#2563EB",
    borderRadius: 4,
  },
  trendMonth: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "500",
  },
  emptyCard: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  emptyCardText: {
    fontSize: 16,
    color: "#6B7280",
  },
  emptyCardSubtext: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
  },
  bookingCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingGuest: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  bookingDates: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  bookingAmount: {
    alignItems: "flex-end",
  },
  bookingPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  pendingBadge: {
    backgroundColor: "#FEF9C3",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
  },
  pendingBadgeText: {
    fontSize: 12,
    color: "#854D0E",
    fontWeight: "500",
  },
  propertyListCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  propertyListInfo: {
    flex: 1,
    marginRight: 12,
  },
  propertyListTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  propertyListLocation: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  propertyListRight: {
    alignItems: "flex-end",
  },
  propertyListPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2563EB",
  },
  propertyStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
  },
  propertyStatusText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
