// src/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 5000,
});

// 1. Проверка соединения с бэкендом
export const testConnection = async () => {
  try {
    const response = await api.get('/');
    console.log('Backend connection OK:', response.data);
    return true;
  } catch (error) {
    console.error('Backend connection failed:', error.message);
    return false;
  }
};

// 2. Проверка авторизации
export const checkAuth = async () => {
  try {
    const response = await api.get('/');
    return response.data.ok;
  } catch (error) {
    console.log('Auth check failed, using mock');
    const token = document.cookie.includes('token');
    return token;
  }
};

// 3. Авторизация
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth', { 
      email,
      password 
    });
    return response.data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const logout = async () => {
  const response = await api.delete('/auth');
  return response.data;
};

export const register = async (userData) => {
  try {
    const response = await api.post('/users', {
      email: userData.email,
      password: userData.password,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone || ''
    });
    return response.data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error; // Пробрасываем ошибку дальше
  }
};

// 4. Рейсы
export const searchFlights = async (filters = {}) => {
  const response = await api.get('/flights');
  return response.data;
};

export const getFlights = async () => {
  const response = await api.get('/flights');
  return response.data;
};

export const getFlightById = async (id) => {
  const response = await api.get(`/flights/${id}`);
  return response.data;
};

// 5. Бронирования
export const createBooking = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const getUserBookings = async (userId) => {
  const response = await api.get(`/bookings/user/${userId}`);
  return response.data;
};

export const getBookingByReference = async (reference) => {
  const response = await api.get(`/bookings/reference/${reference}`);
  return response.data;
};

export default api;