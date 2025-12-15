import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import TestPage from '../TestPage';
import * as api from '../../api';

// Моки
jest.mock('../../api');

describe('TestPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockFlights = [
    { id: 1, flight_number: 'SU 1440', price: 4500 },
    { id: 2, flight_number: 'S7 2501', price: 7200 },
    { id: 3, flight_number: 'U6 321', price: 5800 }
  ];

  const mockLoginResponse = {
    user: { id: 1, email: 'test@example.com', firstName: 'Иван', lastName: 'Петров' }
  };

  test('отображает заголовок страницы', () => {
    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Тестирование бэкенда')).toBeInTheDocument();
  });

  test('проверяет подключение к бэкенду при монтировании', async () => {
    api.testConnection.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Проверяем...')).toBeInTheDocument();

    await waitFor(() => {
      expect(api.testConnection).toHaveBeenCalled();
    });
  });

  test('отображает успешное подключение', async () => {
    api.testConnection.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('✅ Подключено')).toBeInTheDocument();
    });
  });

  test('отображает ошибку подключения', async () => {
    api.testConnection.mockResolvedValue(false);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('❌ Ошибка подключения')).toBeInTheDocument();
    });
  });

  test('повторно проверяет подключение', async () => {
    api.testConnection.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('✅ Подключено')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Проверить снова'));

    expect(api.testConnection).toHaveBeenCalledTimes(2);
  });

  test('получает и отображает рейсы', async () => {
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Получить рейсы'));

    await waitFor(() => {
      expect(api.getFlights).toHaveBeenCalled();
      expect(screen.getByText('Получено рейсов: 3')).toBeInTheDocument();
      expect(screen.getByText('SU 1440 - 4500 ₽')).toBeInTheDocument();
      expect(screen.getByText('S7 2501 - 7200 ₽')).toBeInTheDocument();
      expect(screen.getByText('U6 321 - 5800 ₽')).toBeInTheDocument();
    });
  });

  test('отображает тестовые учетные данные', async () => {
    api.testConnection.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Тестовый пользователь: ivan.petrov@mail.ru / password123')).toBeInTheDocument();
    });
  });

  test('тестирует авторизацию', async () => {
    api.testConnection.mockResolvedValue(true);
    api.login.mockResolvedValue(mockLoginResponse);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Тестовый вход'));

    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith('ivan.petrov@mail.ru', 'password123');
      
      // Проверяем, что отображается результат
      const preElement = screen.getByRole('generic', { name: /json/i });
      expect(preElement).toBeInTheDocument();
      expect(preElement.textContent).toContain('"email": "test@example.com"');
      expect(preElement.textContent).toContain('"firstName": "Иван"');
      expect(preElement.textContent).toContain('"lastName": "Петров"');
    });
  });

  test('обрабатывает ошибку авторизации', async () => {
    api.testConnection.mockResolvedValue(true);
    api.login.mockRejectedValue(new Error('Login failed'));

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Тестовый вход'));

    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith('ivan.petrov@mail.ru', 'password123');
      
      // Проверяем, что отображается ошибка
      const preElement = screen.getByRole('generic', { name: /json/i });
      expect(preElement).toBeInTheDocument();
      expect(preElement.textContent).toContain('"error"');
      expect(preElement.textContent).toContain('Login failed');
    });
  });

  test('обрабатывает ошибку при получении рейсов', async () => {
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockRejectedValue(new Error('Network error'));

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Получить рейсы'));

    await waitFor(() => {
      expect(api.getFlights).toHaveBeenCalled();
      expect(screen.getByText('Error getting flights:')).toBeInTheDocument();
    });
  });

  test('показывает только 3 рейса', async () => {
    const manyFlights = [
      { id: 1, flight_number: 'SU 1440', price: 4500 },
      { id: 2, flight_number: 'S7 2501', price: 7200 },
      { id: 3, flight_number: 'U6 321', price: 5800 },
      { id: 4, flight_number: 'TK 418', price: 24500 },
      { id: 5, flight_number: 'EK 132', price: 38500 }
    ];
    
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockResolvedValue(manyFlights);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Получить рейсы'));

    await waitFor(() => {
      expect(screen.getByText('Получено рейсов: 3')).toBeInTheDocument();
      
      // Проверяем, что показаны только первые 3 рейса
      expect(screen.getByText('SU 1440 - 4500 ₽')).toBeInTheDocument();
      expect(screen.getByText('S7 2501 - 7200 ₽')).toBeInTheDocument();
      expect(screen.getByText('U6 321 - 5800 ₽')).toBeInTheDocument();
      expect(screen.queryByText('TK 418 - 24500 ₽')).not.toBeInTheDocument();
      expect(screen.queryByText('EK 132 - 38500 ₽')).not.toBeInTheDocument();
    });
  });

  test('отображает пустой список при ошибке получения рейсов', async () => {
    api.testConnection.mockResolvedValue(true);
    api.getFlights.mockRejectedValue(new Error('Network error'));

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Получить рейсы'));

    await waitFor(() => {
      expect(api.getFlights).toHaveBeenCalled();
      expect(screen.queryByText('Получено рейсов:')).not.toBeInTheDocument();
    });
  });

  test('форматирует JSON ответ корректно', async () => {
    api.testConnection.mockResolvedValue(true);
    api.login.mockResolvedValue(mockLoginResponse);

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Проверяем...')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Тестовый вход'));

    await waitFor(() => {
      const preElement = screen.getByRole('generic', { name: /json/i });
      const jsonContent = JSON.parse(preElement.textContent);
      
      expect(jsonContent.user).toEqual({
        id: 1,
        email: 'test@example.com',
        firstName: 'Иван',
        lastName: 'Петров'
      });
    });
  });

  test('отображает состояние загрузки', async () => {
    // Задерживаем ответ для проверки состояния загрузки
    api.testConnection.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve(true), 100))
    );

    render(
      <BrowserRouter>
        <TestPage />
      </BrowserRouter>
    );

    // Должно показываться состояние загрузки
    expect(screen.getByText('Проверяем...')).toBeInTheDocument();
  });
});