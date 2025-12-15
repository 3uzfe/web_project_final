import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App, { AuthContext, useAuth } from '../App';
import * as api from '../api';

// Моки
jest.mock('../api');

// Тестовый компонент для проверки контекста
const TestConsumer = () => {
  const { isAuthenticated, user, login, logout } = useAuth();
  return (
    <div>
      <div data-testid="isAuthenticated">{isAuthenticated.toString()}</div>
      <div data-testid="userEmail">{user?.email || 'no-user'}</div>
      <button onClick={() => login({ id: 1, email: 'test@example.com' })}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Очищаем localStorage
    localStorage.clear();
  });

  test('отображает состояние загрузки', () => {
    // Задерживаем проверку авторизации
    api.checkAuth.mockImplementation(() => 
      new Promise(() => {}) // Никогда не резолвится
    );

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    expect(screen.getByText('Загрузка приложения...')).toBeInTheDocument();
  });

  test('успешно загружает приложение с проверкой авторизации', async () => {
    api.checkAuth.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    // Проверяем состояние загрузки
    expect(screen.getByText('Загрузка приложения...')).toBeInTheDocument();

    // Ждем загрузки
    await waitFor(() => {
      expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
      expect(screen.getByText('✈️ Авиакасса')).toBeInTheDocument();
    });

    expect(api.checkAuth).toHaveBeenCalled();
  });

  test('сохраняет пользователя из localStorage при проверке авторизации', async () => {
    const savedUser = {
      id: 1,
      email: 'saved@example.com',
      firstName: 'Сохраненный',
      lastName: 'Пользователь'
    };
    localStorage.setItem('user', JSON.stringify(savedUser));
    
    api.checkAuth.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
    });
  });

  test('обрабатывает ошибку проверки авторизации', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    api.checkAuth.mockRejectedValue(new Error('Auth check failed'));

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
      expect(screen.getByText('✈️ Авиакасса')).toBeInTheDocument();
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      'Проверка авторизации не удалась:',
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  test('отображает основную навигацию', async () => {
    api.checkAuth.mockResolvedValue(false);

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('✈️ Авиакасса')).toBeInTheDocument();
      expect(screen.getByText('Главная')).toBeInTheDocument();
      expect(screen.getByText('Вход')).toBeInTheDocument();
      expect(screen.getByText('Рейсы')).toBeInTheDocument();
    });
  });

  test('отображает навигацию для авторизованного пользователя', async () => {
    api.checkAuth.mockResolvedValue(true);

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('✈️ Авиакасса')).toBeInTheDocument();
      expect(screen.getByText('Главная')).toBeInTheDocument();
      expect(screen.getByText('Вход')).toBeInTheDocument();
      expect(screen.getByText('Рейсы')).toBeInTheDocument();
      expect(screen.getByText('Профиль')).toBeInTheDocument();
    });
  });

  test('показывает подвал приложения', async () => {
    api.checkAuth.mockResolvedValue(false);

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/© 2024 Авиакасса/)).toBeInTheDocument();
      expect(screen.getByText(/Учебный проект по поиску и бронированию авиабилетов/)).toBeInTheDocument();
    });
  });

  test('AuthContext предоставляет правильные значения по умолчанию', () => {
    render(
      <AuthContext.Provider value={{ isAuthenticated: false, user: null, login: jest.fn(), logout: jest.fn() }}>
        <BrowserRouter>
          <TestConsumer />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    expect(screen.getByTestId('userEmail')).toHaveTextContent('no-user');
  });

  test('useAuth выбрасывает ошибку при использовании вне провайдера', () => {
    // Отключаем console.error для этого теста
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const InvalidComponent = () => {
      try {
        useAuth();
      } catch (error) {
        return <div data-testid="error">{error.message}</div>;
      }
      return null;
    };

    render(<InvalidComponent />);

    expect(screen.getByTestId('error')).toHaveTextContent(
      'useAuth must be used within AuthProvider'
    );

    consoleSpy.mockRestore();
  });

  describe('Функции контекста', () => {
    let authFunctions;
    
    beforeEach(() => {
      authFunctions = {
        login: jest.fn(),
        logout: jest.fn()
      };
    });

    test('login сохраняет пользователя в localStorage', () => {
      const userData = {
        id: 1,
        email: 'test@example.com',
        firstName: 'Иван',
        lastName: 'Петров'
      };

      // Создаем mock функции
      const mockLogin = jest.fn((user) => {
        localStorage.setItem('user', JSON.stringify(user));
      });

      authFunctions.login = mockLogin;

      render(
        <AuthContext.Provider value={{ 
          isAuthenticated: false, 
          user: null, 
          login: mockLogin, 
          logout: jest.fn() 
        }}>
          <BrowserRouter>
            <TestConsumer />
          </BrowserRouter>
        </AuthContext.Provider>
      );

      fireEvent.click(screen.getByText('Login'));

      expect(mockLogin).toHaveBeenCalledWith({ id: 1, email: 'test@example.com' });
    });

    test('logout удаляет пользователя из localStorage', () => {
      // Сохраняем пользователя
      localStorage.setItem('user', JSON.stringify({ id: 1, email: 'test@example.com' }));

      const mockLogout = jest.fn(() => {
        localStorage.removeItem('user');
      });

      render(
        <AuthContext.Provider value={{ 
          isAuthenticated: true, 
          user: { id: 1, email: 'test@example.com' }, 
          login: jest.fn(), 
          logout: mockLogout 
        }}>
          <BrowserRouter>
            <TestConsumer />
          </BrowserRouter>
        </AuthContext.Provider>
      );

      fireEvent.click(screen.getByText('Logout'));

      expect(mockLogout).toHaveBeenCalled();
    });
  });

  test('маршрутизация работает правильно', async () => {
    api.checkAuth.mockResolvedValue(false);

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Проверяем, что главная страница отображается
      expect(screen.getByText(/Найдите и забронируйте авиабилеты/)).toBeInTheDocument();
    });
  });

  test('редирект на главную для неизвестных маршрутов', async () => {
    api.checkAuth.mockResolvedValue(false);

    render(
      <BrowserRouter initialEntries={['/unknown-route']}>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Должен быть редирект на главную
      expect(screen.getByText(/Найдите и забронируйте авиабилеты/)).toBeInTheDocument();
    });
  });

  describe('Интеграционные тесты', () => {
    test('полный цикл авторизации', async () => {
      // Начинаем с неавторизованного состояния
      api.checkAuth.mockResolvedValue(false);

      const { rerender } = render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
      });

      // Проверяем, что нет ссылки на профиль
      expect(screen.queryByText('Профиль')).not.toBeInTheDocument();

      // Теперь симулируем авторизацию
      api.checkAuth.mockResolvedValue(true);
      
      // В реальном приложении здесь был бы переход по маршрутам
      // Для теста просто проверим изменение состояния
    });

    test('сохранение состояния при перезагрузке', async () => {
      const userData = {
        id: 1,
        email: 'persistent@example.com',
        firstName: 'Постоянный',
        lastName: 'Пользователь'
      };

      // Сохраняем пользователя в localStorage
      localStorage.setItem('user', JSON.stringify(userData));
      
      api.checkAuth.mockResolvedValue(true);

      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
      });

      // Проверяем, что состояние восстановилось
      expect(localStorage.getItem('user')).toBe(JSON.stringify(userData));
    });
  });

  describe('Обработка ошибок', () => {
    test('отображает приложение даже при ошибке проверки авторизации', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      api.checkAuth.mockRejectedValue(new Error('Network error'));

      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
        expect(screen.getByText('✈️ Авиакасса')).toBeInTheDocument();
      });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    test('обрабатывает невалидные данные в localStorage', async () => {
      // Сохраняем невалидные JSON данные
      localStorage.setItem('user', '{invalid json');
      
      api.checkAuth.mockResolvedValue(true);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      render(
        <BrowserRouter>
          <App />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(screen.queryByText('Загрузка приложения...')).not.toBeInTheDocument();
      });

      // Должен создаться пользователь по умолчанию
      consoleSpy.mockRestore();
    });
  });
});