// Мок для api.js
const mockApi = {
  testConnection: jest.fn(),
  checkAuth: jest.fn(),
  login: jest.fn(),
  logout: jest.fn(),
  register: jest.fn(),
  searchFlights: jest.fn(),
  getFlights: jest.fn(),
  getFlightById: jest.fn(),
  createBooking: jest.fn(),
  getUserBookings: jest.fn(),
  getBookingByReference: jest.fn(),
};

export default {
  ...mockApi,
  __esModule: true,
  default: mockApi,
};

export const testConnection = jest.fn(() => Promise.resolve(true));
export const checkAuth = jest.fn(() => Promise.resolve(false));
export const login = jest.fn(() => Promise.resolve({ user: { id: 1, email: 'test@example.com' } }));
export const logout = jest.fn(() => Promise.resolve({ ok: true }));
export const register = jest.fn(() => Promise.resolve({ id: 1, email: 'test@example.com' }));
export const searchFlights = jest.fn(() => Promise.resolve([]));
export const getFlights = jest.fn(() => Promise.resolve([]));
export const getFlightById = jest.fn(() => Promise.resolve({ id: 1, flight_number: 'SU 1440' }));
export const createBooking = jest.fn(() => Promise.resolve({ bookingReference: 'ABC123' }));
export const getUserBookings = jest.fn(() => Promise.resolve([]));
export const getBookingByReference = jest.fn(() => Promise.resolve({}));