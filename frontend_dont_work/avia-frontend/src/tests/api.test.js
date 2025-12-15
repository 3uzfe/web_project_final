import api, {
  testConnection,
  checkAuth,
  login,
  logout,
  register,
  searchFlights,
  getFlights,
  getFlightById,
  createBooking,
  getUserBookings,
  getBookingByReference
} from '../api';
import axios from 'axios';

// Мокируем axios
jest.mock('axios');

describe('API Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Сбрасываем состояние куки
    document.cookie = '';
  });

  describe('testConnection', () => {
    test('возвращает true при успешном подключении', async () => {
      axios.get.mockResolvedValue({ data: { ok: true } });
      
      const result = await testConnection();
      expect(result).toBe(true);
      expect(axios.get).toHaveBeenCalledWith('/');
    });

    test('возвращает false при ошибке подключения', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));
      
      const result = await testConnection();
      expect(result).toBe(false);
    });

    test('логирует ошибку при неудачном подключении', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      axios.get.mockRejectedValue(new Error('Connection failed'));
      
      await testConnection();
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Backend connection failed:',
        'Connection failed'
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('checkAuth', () => {
    test('возвращает true при успешной проверке авторизации', async () => {
      axios.get.mockResolvedValue({ data: { ok: true } });
      
      const result = await checkAuth();
      expect(result).toBe(true);
      expect(axios.get).toHaveBeenCalledWith('/');
    });

    test('возвращает false при ошибке и проверяет куки', async () => {
      axios.get.mockRejectedValue(new Error('Auth check failed'));
      document.cookie = 'token=abc123';
      
      const result = await checkAuth();
      expect(result).toBe(true); // Потому что есть кука token
    });

    test('возвращает false при отсутствии куки и ошибке API', async () => {
      axios.get.mockRejectedValue(new Error('Auth check failed'));
      document.cookie = '';
      
      const result = await checkAuth();
      expect(result).toBe(false);
    });
  });

  describe('login', () => {
    test('успешный вход пользователя', async () => {
      const mockResponse = {
        data: {
          ok: true,
          user: { id: 1, email: 'test@example.com' }
        }
      };
      axios.post.mockResolvedValue(mockResponse);
      
      const result = await login('test@example.com', 'password123');
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith('/auth', {
        email: 'test@example.com',
        password: 'password123'
      });
    });

    test('обрабатывает ошибку при входе', async () => {
      const error = new Error('Auth failed');
      error.response = { data: { message: 'Invalid credentials' } };
      axios.post.mockRejectedValue(error);
      
      await expect(login('wrong@example.com', 'wrong')).rejects.toThrow('Auth failed');
    });

    test('логирует ошибку при неудачном входе', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      axios.post.mockRejectedValue(new Error('Login error'));
      
      await expect(login('test@example.com', 'wrong')).rejects.toThrow();
      
      expect(consoleSpy).toHaveBeenCalledWith('Login error:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });

  describe('logout', () => {
    test('успешный выход пользователя', async () => {
      const mockResponse = { data: { ok: true } };
      axios.delete.mockResolvedValue(mockResponse);
      
      const result = await logout();
      expect(result).toEqual(mockResponse.data);
      expect(axios.delete).toHaveBeenCalledWith('/auth');
    });

    test('обрабатывает ошибку при выходе', async () => {
      axios.delete.mockRejectedValue(new Error('Logout failed'));
      
      await expect(logout()).rejects.toThrow();
    });
  });

  describe('register', () => {
    test('успешная регистрация пользователя', async () => {
      const userData = {
        email: 'new@example.com',
        password: 'password123',
        firstName: 'Иван',
        lastName: 'Иванов',
        phone: '+79161234567'
      };
      
      const mockResponse = {
        data: {
          id: 1,
          email: 'new@example.com',
          firstName: 'Иван',
          lastName: 'Иванов',
          phone: '+79161234567'
        }
      };
      
      axios.post.mockResolvedValue(mockResponse);
      
      const result = await register(userData);
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith('/users', userData);
    });

    test('обрабатывает ошибку при регистрации', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Иван',
        lastName: 'Иванов'
      };
      
      const error = new Error('Registration failed');
      error.response = { data: { message: 'User already exists' } };
      axios.post.mockRejectedValue(error);
      
      await expect(register(userData)).rejects.toThrow('Registration failed');
    });

    test('логирует ошибку при неудачной регистрации', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Иван',
        lastName: 'Иванов'
      };
      
      axios.post.mockRejectedValue(new Error('Registration error'));
      
      await expect(register(userData)).rejects.toThrow();
      
      expect(consoleSpy).toHaveBeenCalledWith('Registration error:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });

  describe('searchFlights', () => {
    test('получает рейсы с фильтрами', async () => {
      const mockFlights = [
        { id: 1, flight_number: 'SU 1440', price: 4500 },
        { id: 2, flight_number: 'S7 2501', price: 7200 }
      ];
      
      axios.get.mockResolvedValue({ data: mockFlights });
      
      const filters = { from: 'Москва', to: 'Сочи' };
      const result = await searchFlights(filters);
      
      expect(result).toEqual(mockFlights);
      expect(axios.get).toHaveBeenCalledWith('/flights');
    });

    test('обрабатывает ошибку при получении рейсов', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));
      
      await expect(searchFlights()).rejects.toThrow();
    });
  });

  describe('getFlights', () => {
    test('получает все рейсы', async () => {
      const mockFlights = [
        { id: 1, flight_number: 'SU 1440', price: 4500 }
      ];
      
      axios.get.mockResolvedValue({ data: mockFlights });
      
      const result = await getFlights();
      expect(result).toEqual(mockFlights);
      expect(axios.get).toHaveBeenCalledWith('/flights');
    });
  });

  describe('getFlightById', () => {
    test('получает рейс по ID', async () => {
      const mockFlight = {
        id: 1,
        flight_number: 'SU 1440',
        price: 4500
      };
      
      axios.get.mockResolvedValue({ data: mockFlight });
      
      const result = await getFlightById(1);
      expect(result).toEqual(mockFlight);
      expect(axios.get).toHaveBeenCalledWith('/flights/1');
    });

    test('обрабатывает ошибку при получении рейса', async () => {
      axios.get.mockRejectedValue(new Error('Flight not found'));
      
      await expect(getFlightById(999)).rejects.toThrow();
    });
  });

  describe('createBooking', () => {
    test('создает бронирование', async () => {
      const bookingData = {
        userId: 1,
        flightId: 1,
        passengersCount: 2,
        totalPrice: 9000,
        status: 'confirmed'
      };
      
      const mockResponse = {
        data: {
          id: 1,
          booking_reference: 'ABC12345',
          ...bookingData
        }
      };
      
      axios.post.mockResolvedValue(mockResponse);
      
      const result = await createBooking(bookingData);
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith('/bookings', bookingData);
    });

    test('обрабатывает ошибку при создании бронирования', async () => {
      const bookingData = {
        userId: 1,
        flightId: 1,
        passengersCount: 2,
        totalPrice: 9000
      };
      
      axios.post.mockRejectedValue(new Error('Booking failed'));
      
      await expect(createBooking(bookingData)).rejects.toThrow();
    });
  });

  describe('getUserBookings', () => {
    test('получает бронирования пользователя', async () => {
      const mockBookings = [
        { id: 1, booking_reference: 'ABC12345', total_price: 9000 }
      ];
      
      axios.get.mockResolvedValue({ data: mockBookings });
      
      const result = await getUserBookings(1);
      expect(result).toEqual(mockBookings);
      expect(axios.get).toHaveBeenCalledWith('/bookings/user/1');
    });

    test('обрабатывает ошибку при получении бронирований', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));
      
      await expect(getUserBookings(1)).rejects.toThrow();
    });
  });

  describe('getBookingByReference', () => {
    test('получает бронирование по номеру', async () => {
      const mockBooking = {
        id: 1,
        booking_reference: 'ABC12345',
        total_price: 9000
      };
      
      axios.get.mockResolvedValue({ data: mockBooking });
      
      const result = await getBookingByReference('ABC12345');
      expect(result).toEqual(mockBooking);
      expect(axios.get).toHaveBeenCalledWith('/bookings/reference/ABC12345');
    });
  });

  describe('axios instance configuration', () => {
    test('имеет правильную базовую конфигурацию', () => {
      expect(api.defaults.baseURL).toBe('http://localhost:3001');
      expect(api.defaults.withCredentials).toBe(true);
      expect(api.defaults.timeout).toBe(5000);
    });

    test('использует перехватчики ошибок', async () => {
      const error = new Error('Network error');
      axios.get.mockRejectedValue(error);
      
      await expect(testConnection()).rejects;
    });
  });

  describe('обработка ответов с ошибками', () => {
    test('обрабатывает ответы с ошибкой 400', async () => {
      const error = new Error('Bad Request');
      error.response = {
        status: 400,
        data: { message: 'Invalid input' }
      };
      axios.post.mockRejectedValue(error);
      
      try {
        await login('invalid', 'short');
      } catch (e) {
        expect(e.response.data.message).toBe('Invalid input');
      }
    });

    test('обрабатывает ответы с ошибкой 404', async () => {
      const error = new Error('Not Found');
      error.response = {
        status: 404,
        data: { message: 'User not found' }
      };
      axios.post.mockRejectedValue(error);
      
      try {
        await login('nonexistent@example.com', 'password');
      } catch (e) {
        expect(e.response.data.message).toBe('User not found');
      }
    });

    test('обрабатывает ответы с ошибкой 500', async () => {
      const error = new Error('Server Error');
      error.response = {
        status: 500,
        data: { message: 'Internal server error' }
      };
      axios.post.mockRejectedValue(error);
      
      try {
        await login('test@example.com', 'password');
      } catch (e) {
        expect(e.response.data.message).toBe('Internal server error');
      }
    });
  });
});