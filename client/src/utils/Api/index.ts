// const API_BASE_URL = 'http://localhost:3000/api'; 
const API_BASE_URL = 'https://twk16944-3000.inc1.devtunnels.ms/api'; // ✅ Changed to 5000

// Generic request handler
const request = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    // credentials: 'include', // For cookies/sessions
    ...options,
  };

  if (!config.headers) {
    config.headers = {};
  }

  // Only set Content-Type for non-FormData requests
  if (!(options.body instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }

  // Add authorization header if token exists
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('✅ Authorization header set',token);
  } else {
    console.log('❌ No token found in localStorage');
  }

  try {
    const response = await fetch(url, config);
    
    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    const data = contentType?.includes('application/json') 
      ? await response.json() 
      : await response.text();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

// HTTP method helpers
export const api = {
  get: (endpoint) => request(endpoint),
  
  post: (endpoint, data) => {
    if (data instanceof FormData) {
      return request(endpoint, {
        method: 'POST',
        body: data,
      });
    }
    // Otherwise, stringify JSON data
    return request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  put: (endpoint, data) => {
    if (data instanceof FormData) {
      return request(endpoint, {
        method: 'PUT',
        body: data,
      });
    }
    return request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  patch: (endpoint, data) => {
    if (data instanceof FormData) {
      return request(endpoint, {
        method: 'PATCH',
        body: data,
      });
    }
    return request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },
  
  delete: (endpoint) => request(endpoint, {
    method: 'DELETE',
  }),
};

export default api;