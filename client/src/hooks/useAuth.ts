import type { User } from "@shared/schema";

// Auth is disabled; always operate as a demo user.
const demoUser: User = {
  id: "demo-user",
  email: "demo@example.com",
  passwordHash: "demo",
  firstName: "Demo",
  lastName: "User",
  profileImageUrl: "",
  createdAt: new Date(),
  updatedAt: new Date(),
};

export function useAuth() {
  return {
    user: demoUser,
    isLoading: false,
    isAuthenticated: true,
    error: undefined,
  };
}
