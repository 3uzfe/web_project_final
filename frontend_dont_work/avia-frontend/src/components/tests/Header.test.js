import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthContext } from '../../App';
import Header from '../Header';

// Мок useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Обертка с контекстом и роутером
const renderWithProviders = (isAuthenticated = false, user = null) => {
  const logoutMock = jest.fn();
  
  return render(
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user, 
      logout: logoutMock 
    }}>
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    </AuthContext.Provider>
  );
};

describe('Header Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('отображает логотип и название', () => {
    renderWithProviders();
    
    expect(screen.getByText('✈️')).toBeInTheDocument();
    expect(screen.getByText('Авиакасса')).toBeInTheDocument();
  });

  test('отображает навигацию для неавторизованного пользователя', () => {
    renderWithProviders(false);
    
    expect(screen.getByText('🏠 Главная')).toBeInTheDocument();
    expect(screen.getByText('🔍 Поиск рейсов')).toBeInTheDocument();
    expect(screen.getByText('🔑 Вход / Регистрация')).toBeInTheDocument();
    expect(screen.queryByText('👤 Мой профиль')).not.toBeInTheDocument();
  });

  test('отображает навигацию для авторизованного пользователя', () => {
    const user = { email: 'test@example.com' };
    renderWithProviders(true, user);
    
    expect(screen.getByText('🏠 Главная')).toBeInTheDocument();
    expect(screen.getByText('🔍 Поиск рейсов')).toBeInTheDocument();
    expect(screen.getByText('👤 Мой профиль')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Выйти')).toBeInTheDocument();
    expect(screen.queryByText('🔑 Вход / Регистрация')).not.toBeInTheDocument();
  });

  test('отображает тестовую ссылку только в режиме разработки', () => {
    // Сохраняем оригинальный NODE_ENV
    const originalNodeEnv = process.env.NODE_ENV;
    
    // Тест для development
    process.env.NODE_ENV = 'development';
    const { rerender } = renderWithProviders();
    expect(screen.getByText('🧪 Тест API')).toBeInTheDocument();
    
    // Тест для production
    process.env.NODE_ENV = 'production';
    rerender(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );
    expect(screen.queryByText('🧪 Тест API')).not.toBeInTheDocument();
    
    // Восстанавливаем NODE_ENV
    process.env.NODE_ENV = originalNodeEnv;
  });

  test('ссылки ведут на правильные пути', () => {
    renderWithProviders();
    
    const homeLink = screen.getByText('🏠 Главная').closest('a');
    const flightsLink = screen.getByText('🔍 Поиск рейсов').closest('a');
    const authLink = screen.getByText('🔑 Вход / Регистрация').closest('a');
    
    expect(homeLink).toHaveAttribute('href', '/');
    expect(flightsLink).toHaveAttribute('href', '/flights');
    expect(authLink).toHaveAttribute('href', '/auth');
  });

  test('клик по логотипу ведет на главную', () => {
    renderWithProviders();
    
    const logo = screen.getByText('Авиакасса').closest('a');
    expect(logo).toHaveAttribute('href', '/');
  });
});