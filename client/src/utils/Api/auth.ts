import { api } from './index';

// Auth API endpoints
export const auth = {
  /**
   * Sign up a new user
   * @param {string} email 
   * @param {string} password 
   * @param {object} userData 
   * @returns {Promise<{user: object, token: string}>}
   */
  signup: async (email, password, userData = {}) => {
    try {
      const response = await api.post('/signup', {
        email,
        password,
        ...userData
      });

      // Store token in localStorage if available
      if (response.token) {
        localStorage.setItem('token', response.token);
        console.log('✅ Token stored successfully after signup');
      }

      return response;
    } catch (error) {
      console.error('Signup failed:', error);
      throw error;
    }
  },

  /**
   * Sign in with email and password
   * @param {string} email 
   * @param {string} password 
   * @returns {Promise<{user: object, token: string}>}
   */
  signin: async (email, password) => {
    try {
      const response = await api.post('/auth/signin', {
        email,
        password
      });

      // Store token in localStorage if available
      if (response.token) {
        localStorage.setItem('token', response.token);
        console.log('✅ Token stored successfully');
      }

      return response;
    } catch (error) {
      console.error('Signin failed:', error);
      throw error;
    }
  },

  /**
   * Sign out the current user
   * @returns {Promise<void>}
   */
  signout: async () => {
    try {
      await api.post('/auth/signout');
    } catch (error) {
      console.error('Signout API call failed:', error);
    } finally {
      localStorage.removeItem('token');
      console.log('✅ User signed out and token removed');
    }
  }
};

export default auth;