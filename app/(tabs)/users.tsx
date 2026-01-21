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
import { userService } from "@/src/services";
import type { User, UserRole } from "@/src/types";

export default function UsersScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "customer" | "owner">("all");

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const data = await userService.getAllUsers();
      // Filter out admin users from the list
      setUsers(data.filter((u) => u.role !== "admin"));
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers =
    filter === "all" ? users : users.filter((u) => u.role === filter);

  const handleToggleActive = async (user: User) => {
    const action = user.isActive ? "deactivate" : "activate";
    Alert.alert(
      `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
      `Are you sure you want to ${action} ${user.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: action.charAt(0).toUpperCase() + action.slice(1),
          style: user.isActive ? "destructive" : "default",
          onPress: async () => {
            try {
              const updated = await userService.toggleUserActive(
                user.id,
                !user.isActive,
              );
              setUsers((prev) =>
                prev.map((u) => (u.id === user.id ? updated : u)),
              );
            } catch (error) {
              Alert.alert("Error", "Failed to update user status");
            }
          },
        },
      ],
    );
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case "owner":
        return { backgroundColor: "#DBEAFE", color: "#1E40AF" };
      case "customer":
        return { backgroundColor: "#DCFCE7", color: "#166534" };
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
        {(["all", "customer", "owner"] as const).map((role) => (
          <TouchableOpacity
            key={role}
            style={[
              styles.filterTab,
              filter === role && styles.filterTabActive,
            ]}
            onPress={() => setFilter(role)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === role && styles.filterTabTextActive,
              ]}
            >
              {role === "all"
                ? "All Users"
                : role.charAt(0).toUpperCase() + role.slice(1) + "s"}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchUsers} />
        }
      >
        {isLoading && users.length === 0 ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : filteredUsers.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        ) : (
          filteredUsers.map((user) => (
            <View key={user.id} style={styles.userCard}>
              <View style={styles.userAvatar}>
                <Text style={styles.avatarText}>
                  {user.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.userInfo}>
                <View style={styles.userHeader}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <View
                    style={[
                      styles.roleBadge,
                      {
                        backgroundColor: getRoleBadgeStyle(user.role)
                          .backgroundColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        { color: getRoleBadgeStyle(user.role).color },
                      ]}
                    >
                      {user.role}
                    </Text>
                  </View>
                </View>
                <Text style={styles.userEmail}>{user.email}</Text>
                <Text style={styles.userDate}>
                  Joined: {new Date(user.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.statusButton,
                  user.isActive
                    ? styles.deactivateButton
                    : styles.activateButton,
                ]}
                onPress={() => handleToggleActive(user)}
              >
                <Text
                  style={[
                    styles.statusButtonText,
                    user.isActive
                      ? styles.deactivateButtonText
                      : styles.activateButtonText,
                  ]}
                >
                  {user.isActive ? "Deactivate" : "Activate"}
                </Text>
              </TouchableOpacity>
            </View>
          ))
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
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  userInfo: {
    flex: 1,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  roleText: {
    fontSize: 12,
    fontWeight: "500",
  },
  userEmail: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 2,
  },
  userDate: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deactivateButton: {
    backgroundColor: "#FEE2E2",
  },
  activateButton: {
    backgroundColor: "#DCFCE7",
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  deactivateButtonText: {
    color: "#991B1B",
  },
  activateButtonText: {
    color: "#166534",
  },
});
