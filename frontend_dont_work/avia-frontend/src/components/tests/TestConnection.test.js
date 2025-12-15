import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TestConnection from '../TestConnection';
import * as api from '../../api';

// Моки для API функций
jest.mock('../../api');

describe('TestConnection Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('отображает начальное состояние', () => {
    render(<TestConnection />);
    
    expect(screen.getByText('🧪 Тестирование подключения к бэкенду')).toBeInTheDocument();
    expect(screen.getByText('Проверка подключения...')).toBeInTheDocument();
    expect(screen.getByText('Проверить снова')).toBeInTheDocument();
  });

  test('проверяет подключение при монтировании', async () => {
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockResolvedValue([
      { id: 1, flight_number: 'SU 1440', price: 4500, available_seats: 45 },
      { id: 2, flight_number: 'S7 2501', price: 7200, available_seats: 23 }
    ]);

    render(<TestConnection />);
    
    await waitFor(() => {
      expect(api.testConnection).toHaveBeenCalled();
    });
  });

  test('отображает успешное подключение', async () => {
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockResolvedValue([
      { id: 1, flight_number: 'SU 1440', price: 4500, available_seats: 45 },
      { id: 2, flight_number: 'S7 2501', price: 7200, available_seats: 23 }
    ]);

    render(<TestConnection />);
    
    await waitFor(() => {
      expect(screen.getByText(/✅ Подключено к бэкенду/)).toBeInTheDocument();
      expect(screen.getByText(/Получено рейсов:/)).toBeInTheDocument();
    });
  });

  test('отображает ошибку подключения', async () => {
    api.testConnection.mockResolvedValue(false);

    render(<TestConnection />);
    
    await waitFor(() => {
      expect(screen.getByText('❌ Нет подключения к бэкенду')).toBeInTheDocument();
    });
  });

  test('тестирует авторизацию', async () => {
    api.login.mockResolvedValue({
      ok: true,
      user: { id: 1, email: 'test@example.com' }
    });

    render(<TestConnection />);
    
    fireEvent.click(screen.getByText('Тестовый вход'));
    
    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith('ivan.petrov@mail.ru', 'password123');
      expect(screen.getByText('✅ Успешно: Авторизация успешна')).toBeInTheDocument();
    });
  });

  test('обрабатывает ошибку авторизации', async () => {
    api.login.mockRejectedValue(new Error('Auth failed'));

    render(<TestConnection />);
    
    fireEvent.click(screen.getByText('Тестовый вход'));
    
    await waitFor(() => {
      expect(screen.getByText('❌ Ошибка: Ошибка авторизации')).toBeInTheDocument();
    });
  });

  test('сбрасывает тесты', async () => {
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockResolvedValue([{ id: 1, flight_number: 'SU 1440', price: 4500 }]);

    render(<TestConnection />);
    
    await waitFor(() => {
      expect(screen.getByText('Получить рейсы')).toBeInTheDocument();
    });
    
    fireEvent.click(screen.getByText('Сбросить тесты'));
    
    expect(screen.getByText('Проверка подключения...')).toBeInTheDocument();
    expect(screen.queryByText('Получено рейсов:')).not.toBeInTheDocument();
  });

  test('показывает тестовые учетные данные', () => {
    render(<TestConnection />);
    
    expect(screen.getByText('ivan.petrov@mail.ru')).toBeInTheDocument();
    expect(screen.getByText('password123')).toBeInTheDocument();
  });
});