import api from './api.js';
import useAuthStore from '../store/authStore.js';

/**
 * Register a new user (patient or doctor)
 * @param {Object} data - { name, email, password, role, phone, specialization?, experience? }
 */
export const register = async (data) => {
  const response = await api.post('/auth/register', data);
  const { token, user } = response.data;
  useAuthStore.getState().setAuth(user, token);
  return response.data;
};

/**
 * Login with email + password
 * @param {string} email
 * @param {string} password
 */
export const login = async (email, password) => {
  if (!navigator.onLine) {
    const { offlineCredentials, user, token } = useAuthStore.getState();
    
    // Check if entered credentials match the locally cached last successful login
    if (offlineCredentials && 
        offlineCredentials.email === email && 
        offlineCredentials.password === password) {
      
      console.log('📶 Offline Login: Using cached identity');
      useAuthStore.getState().setAuth(user, token);
      return { user, token, offline: true };
    }
    
    throw { response: { data: { message: 'Offline: No cached credentials found for this email on this device.' } } };
  }

  const response = await api.post('/auth/login', { email, password });
  const { token, user } = response.data;
  
  // Cache credentials and session for future offline access
  const authStore = useAuthStore.getState();
  authStore.setAuth(user, token);
  authStore.cacheCredentials(email, password);
  
  return response.data;
};

/**
 * Fetch current user from backend (validates token)
 */
export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data.user;
};

/**
 * Logout — clears store + localStorage
 */
export const logout = () => {
  useAuthStore.getState().logout();
};
