import api from '../../api';
import axios from 'axios';

// Мокируем axios
jest.mock('axios');

describe('API Module', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('testConnection', () => {
    test('возвращает true при успешном подключении', async () => {
      axios.get.mockResolvedValue({ data: { ok: true } });
      
      const result = await api.testConnection();
      expect(result).toBe(true);
      expect(axios.get).toHaveBeenCalledWith('/');
    });

    test('возвращает false при ошибке подключения', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));
      
      const result = await api.testConnection();
      expect(result).toBe(false);
    });
  });

  describe('login', () => {
    test('успешный вход возвращает данные пользователя', async () => {
      const mockResponse = {
        data: {
          ok: true,
          user: { id: 1, email: 'test@example.com' }
        }
      };
      axios.post.mockResolvedValue(mockResponse);
      
      const result = await api.login('test@example.com', 'password');
      expect(result).toEqual(mockResponse.data);
      expect(axios.post).toHaveBeenCalledWith('/auth', {
        email: 'test@example.com',
        password: 'password'
      });
    });

    test('обработка ошибки при входе', async () => {
      axios.post.mockRejectedValue(new Error('Auth failed'));
      
      await expect(api.login('test@example.com', 'wrong')).rejects.toThrow();
    });
  });

  describe('searchFlights', () => {
    test('возвращает список рейсов', async () => {
      const mockFlights = [
        { id: 1, flight_number: 'SU 1440', price: 4500 }
      ];
      axios.get.mockResolvedValue({ data: mockFlights });
      
      const result = await api.searchFlights();
      expect(result).toEqual(mockFlights);
      expect(axios.get).toHaveBeenCalledWith('/flights');
    });

    test('обработка ошибки при получении рейсов', async () => {
      axios.get.mockRejectedValue(new Error('Network error'));
      
      await expect(api.searchFlights()).rejects.toThrow();
    });
  });
});