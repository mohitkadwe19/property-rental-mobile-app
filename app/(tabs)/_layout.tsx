import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "@/src/stores";

export default function TabLayout() {
  const { user } = useAuthStore();
  const role = user?.role || "customer";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#6B7280",
        headerShown: true,
      }}
    >
      {/* Home/Dashboard - shown for all roles */}
      <Tabs.Screen
        name="index"
        options={{
          title: role === "customer" ? "Home" : "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name={role === "admin" ? "stats-chart" : "home"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* Search - only for customers */}
      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          href: role === "customer" ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="search" size={size} color={color} />
          ),
        }}
      />

      {/* Properties - for owners and admins */}
      <Tabs.Screen
        name="properties"
        options={{
          title: "Properties",
          href: role !== "customer" ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="business" size={size} color={color} />
          ),
        }}
      />

      {/* Users - only for admins */}
      <Tabs.Screen
        name="users"
        options={{
          title: "Users",
          href: role === "admin" ? undefined : null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />

      {/* Bookings - shown for all roles */}
      <Tabs.Screen
        name="bookings"
        options={{
          title: "Bookings",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" size={size} color={color} />
          ),
        }}
      />

      {/* Profile - shown for all roles */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
