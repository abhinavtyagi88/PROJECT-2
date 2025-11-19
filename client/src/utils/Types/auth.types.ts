// src/types/auth.ts

export interface SignUpData {
  email: string;
  password: string;
  [key: string]: any;
}

export interface SignInData {
  email: string;
  password: string;
}

// Generic API wrapper for ALL API responses
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// Auth-specific data returned in `data`
export interface AuthData {
  user: User;
  token: string;
  success:boolean;
}

export interface User {
  id: string | number;
  _id: string;
  email: string;
  username: string;
  role: string;
  name?: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  success: boolean;
  user: User;
  token: string;
}

export interface ApiError {
  message: string;
  status: number;
  data?: any;
}
