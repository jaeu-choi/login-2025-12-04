export type UserRole = "student" | "instructor" | "admin";
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  enrolledCourses?: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export type LoginState = {
  // 1. 결과 상태
  success: boolean;

  // 2. 피드백 메시지 (토스트용)
  message?: string | null;

  // 3. 필드별 검증 에러 (폼 UI용)
  errors?: {
    email?: string[];
    password?: string[];
  };

  inputs?: {
    email?: string;
    // password는 보안상 보통 돌려주지 않고 비워둡니다.
  };
};
