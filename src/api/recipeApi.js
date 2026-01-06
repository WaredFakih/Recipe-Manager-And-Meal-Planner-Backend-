import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout');
      return Promise.reject(new Error('Request timeout. Please check your connection.'));
    }
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    if (error.response?.status === 500) {
      console.error('Server error:', error);
      return Promise.reject(new Error('Server error. Please try again later.'));
    }
    
    if (!error.response) {
      console.error('Network error:', error);
      return Promise.reject(new Error('Network error. Please check your connection.'));
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      console.error('Error registering:', error);
      throw error;
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  },

  // Get user profile
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      console.error('Error getting profile:', error);
      throw error;
    }
  }
};

// Recipes API
export const recipeApi = {
  // Get all recipes
  getAll: async () => {
    try {
      const response = await api.get('/recipes');
      return response.data;
    } catch (error) {
      console.error('Error fetching recipes:', error);
      throw error;
    }
  },

  // Get single recipe by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/recipes/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching recipe ${id}:`, error);
      throw error;
    }
  },

  // Add new recipe
  create: async (recipeData) => {
    try {
      const response = await api.post('/recipes', recipeData);
      return response.data;
    } catch (error) {
      console.error('Error adding recipe:', error);
      throw error;
    }
  },

  // Delete recipe
  delete: async (id) => {
    try {
      const response = await api.delete(`/recipes/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting recipe ${id}:`, error);
      throw error;
    }
  },
};

// Meal Plans API
export const mealPlanApi = {
  // Get all meal plans
  getAll: async () => {
    try {
      const response = await api.get('/meal-plans');
      return response.data;
    } catch (error) {
      console.error('Error fetching meal plans:', error);
      throw error;
    }
  },

  // Add to meal plan
  add: async (day, recipe) => {
    try {
      const response = await api.post('/meal-plans', { day, recipe });
      return response.data;
    } catch (error) {
      console.error('Error adding to meal plan:', error);
      throw error;
    }
  },

  // Remove from meal plan
  remove: async (key) => {
    try {
      const response = await api.delete(`/meal-plans/${key}`);
      return response.data;
    } catch (error) {
      console.error('Error removing from meal plan:', error);
      throw error;
    }
  },

  // Clear all meal plans
  clearAll: async () => {
    try {
      const response = await api.delete('/meal-plans');
      return response.data;
    } catch (error) {
      console.error('Error clearing meal plans:', error);
      throw error;
    }
  },
};

// Shopping List API
export const shoppingListApi = {
  // Get shopping list
  getAll: async () => {
    try {
      const response = await api.get('/shopping-list');
      return response.data;
    } catch (error) {
      console.error('Error fetching shopping list:', error);
      throw error;
    }
  },

  // Generate shopping list from meal plan
  generate: async () => {
    try {
      const response = await api.post('/shopping-list/generate');
      return response.data;
    } catch (error) {
      console.error('Error generating shopping list:', error);
      throw error;
    }
  },

  // Toggle purchased status
  togglePurchased: async (id) => {
    try {
      const response = await api.put(`/shopping-list/items/${id}/toggle`);
      return response.data;
    } catch (error) {
      console.error('Error toggling purchased status:', error);
      throw error;
    }
  },

  // Clear purchased items
  clearPurchased: async () => {
    try {
      const response = await api.delete('/shopping-list/items/purchased');
      return response.data;
    } catch (error) {
      console.error('Error clearing purchased items:', error);
      throw error;
    }
  },
};

export default api;