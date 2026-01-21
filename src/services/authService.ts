import api from "./api";
import type { User, LoginForm, RegisterForm } from "../types";

export const authService = {
  // Login user by email/password (mock - checks against users list)
  async login(credentials: LoginForm): Promise<User | null> {
    const { data: users } = await api.get<User[]>("/users", {
      params: { email: credentials.email },
    });

    const user = users.find((u) => u.email === credentials.email && u.isActive);

    if (user) {
      // In a real app, we'd verify password on backend
      return user;
    }
    return null;
  },

  // Register new user
  async register(form: RegisterForm): Promise<User> {
    // Check if email already exists
    const { data: existingUsers } = await api.get<User[]>("/users", {
      params: { email: form.email },
    });

    if (existingUsers.length > 0) {
      throw new Error("Email already registered");
    }

    const newUser: Omit<User, "id"> = {
      email: form.email,
      name: form.name,
      role: form.role,
      phone: form.phone || "",
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const { data: user } = await api.post<User>("/users", newUser);
    return user;
  },

  // Get user by ID
  async getUserById(id: string): Promise<User | null> {
    try {
      const { data: user } = await api.get<User>(`/users/${id}`);
      return user;
    } catch {
      return null;
    }
  },
};

export default authService;
