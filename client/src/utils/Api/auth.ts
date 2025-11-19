// src/utils/Api/auth.ts

import api from '@/utils/Api';
import type { 
  SignInData, 
  SignUpData, 
  ApiResponse, 
  AuthData 
} from '@/utils/Types/auth.types';

export const auth = {
  // 👉 SIGNUP
  signup: async (data: SignUpData) => {
    return api.post<ApiResponse<AuthData>>('/signup', data);
  },

  // 👉 SIGNIN
  signin: async (data: SignInData) => {
    const res = await api.post<ApiResponse<AuthData>>('/auth/signin', data);

    // Save token to localStorage
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }

    return res.data; // returns { user, token }
  },

  signout: async () => {
    try {
      await api.post('/auth/signout');
    } finally {
      localStorage.removeItem('token');
    }
  },

  me: async () => {
    return api.get<ApiResponse<AuthData['user']>>('/auth/me');
  }
};

export default auth;
