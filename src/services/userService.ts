import api from "./api";
import type { User } from "../types";

export const userService = {
  // Get all users (admin)
  async getAllUsers(): Promise<User[]> {
    const { data } = await api.get<User[]>("/users");
    return data;
  },

  // Get user by ID
  async getUserById(id: string): Promise<User | null> {
    try {
      const { data } = await api.get<User>(`/users/${id}`);
      return data;
    } catch {
      return null;
    }
  },

  // Toggle user active status (admin)
  async toggleUserActive(id: string, isActive: boolean): Promise<User> {
    const { data } = await api.patch<User>(`/users/${id}`, { isActive });
    return data;
  },

  // Get users by role
  async getUsersByRole(role: "customer" | "owner" | "admin"): Promise<User[]> {
    const { data } = await api.get<User[]>("/users", {
      params: { role },
    });
    return data;
  },
};

export default userService;
