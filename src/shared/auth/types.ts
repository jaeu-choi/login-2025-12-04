// src/shared/lib/auth/definitions.ts
export type UserRole = "user" | "admin";

export interface User {
  id: number;
  username: string;
  role: UserRole;
  // 필요한 추가 필드
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string; // 백엔드에서 추가 발급 필요
}
