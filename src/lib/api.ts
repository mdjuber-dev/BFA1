export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:5000";

export type UserRole = "user" | "admin";
export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AppUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface Application {
  id: number;
  user_id: number;
  category: string;
  franchise_name: string | null;
  status: ApplicationStatus;
  message?: string | null;
  created_at: string;
}

export interface AdminApplication extends Application {
  user_name: string;
  user_email: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    error: "Invalid server response",
  }))) as ApiResponse<T>;

  if (!response.ok || payload.success === false) {
    throw new Error(payload.error || "Request failed");
  }

  return payload.data as T;
}

export function getStoredUser(): AppUser | null {
  const id = Number(localStorage.getItem("userId"));
  const name = localStorage.getItem("userName");
  const email = localStorage.getItem("userEmail");
  const role = (localStorage.getItem("userRole") as UserRole | null) || "user";

  if (!Number.isInteger(id) || !name || !email) {
    return null;
  }

  return { id, name, email, role };
}

export function saveStoredUser(user: AppUser) {
  localStorage.setItem("userId", String(user.id));
  localStorage.setItem("userName", user.name);
  localStorage.setItem("userEmail", user.email);
  localStorage.setItem("userRole", user.role || "user");
}

export function clearStoredUser() {
  localStorage.removeItem("userId");
  localStorage.removeItem("userName");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userRole");
}

export function getStoredUserId() {
  const userId = Number(localStorage.getItem("userId"));
  return Number.isInteger(userId) ? userId : null;
}

export async function loginUser(email: string, password: string) {
  const user = await request<AppUser>("/api/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveStoredUser(user);
  return user;
}

export async function signupUser(name: string, email: string, password: string) {
  return request<AppUser>("/api/signup", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function getUser(id: number) {
  return request<AppUser>(`/api/user/${id}`);
}

export async function updateUserProfile(id: number, name: string, email: string) {
  const user = await request<AppUser>("/api/update-user", {
    method: "POST",
    body: JSON.stringify({ id, name, email }),
  });
  saveStoredUser(user);
  return user;
}

export function getUserApplications(userId: number) {
  return request<Application[]>(`/api/applications/${userId}`);
}

export function createApplication(payload: {
  userId: number;
  category: string;
  franchise_name: string;
  message: string;
}) {
  return request<Application>("/api/apply", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getNotifications(userId: number) {
  return request<NotificationItem[]>(`/api/notifications/${userId}`);
}

export function markNotificationRead(id: number) {
  return request<NotificationItem>(`/api/notifications/read/${id}`, {
    method: "PUT",
  });
}

export function markAllNotificationsRead(userId: number) {
  return request<void>(`/api/notifications/${userId}/read-all`, {
    method: "PUT",
  });
}

export function deleteNotification(id: number) {
  return request<void>(`/api/notifications/${id}`, {
    method: "DELETE",
  });
}

export function getAdminApplications() {
  return request<AdminApplication[]>("/api/admin/applications");
}

export function updateAdminApplicationStatus(id: number, status: ApplicationStatus) {
  return request<Application>(`/api/admin/application/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export function getAdminUsers() {
  return request<AppUser[]>("/api/admin/users");
}

export function subscribeNewsletter(email: string) {
  return request<{ id: number; email: string; created_at: string }>("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function getApplicationImage(app: Pick<Application, "category" | "franchise_name">) {
  const target = `${app.franchise_name || ""} ${app.category || ""}`.toLowerCase();

  if (target.includes("coffee") || target.includes("cafe")) {
    return "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=400";
  }

  if (target.includes("fitness") || target.includes("gym") || target.includes("wellness")) {
    return "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400";
  }

  if (target.includes("pizza")) {
    return "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400";
  }

  if (target.includes("food") || target.includes("restaurant") || target.includes("burger")) {
    return "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=400";
  }

  if (target.includes("education") || target.includes("learning")) {
    return "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=400";
  }

  return "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=400";
}

export function getMessageField(message: string | null | undefined, label: string) {
  if (!message) return "";

  const line = message
    .split("\n")
    .map((item) => item.trim())
    .find((item) => item.toLowerCase().startsWith(`${label.toLowerCase()}:`));

  return line ? line.split(":").slice(1).join(":").trim() : "";
}
