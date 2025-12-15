import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AuthPage from '../AuthPage';
import * as api from '../../api';

// Моки
jest.mock('../../api');
jest.mock('../../App', () => ({
  useAuth: () => ({
    login: jest.fn()
  })
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('AuthPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  test('отображает форму входа по умолчанию', () => {
    renderWithRouter(<AuthPage />);
    
    expect(screen.getByText('Вход')).toBeInTheDocument();
    expect(screen.getByText('Вход в личный кабинет')).toBeInTheDocument();
    expect(screen.getByText('Войти в систему')).toBeInTheDocument();
    expect(screen.queryByText('Имя:')).not.toBeInTheDocument();
    expect(screen.queryByText('Фамилия:')).not.toBeInTheDocument();
  });

  test('переключается на регистрацию', () => {
    renderWithRouter(<AuthPage />);
    
    fireEvent.click(screen.getByText('Регистрация'));
    
    expect(screen.getByText('Регистрация нового пользователя')).toBeInTheDocument();
    expect(screen.getByText('Зарегистрироваться')).toBeInTheDocument();
    expect(screen.getByText('Имя:')).toBeInTheDocument();
    expect(screen.getByText('Фамилия:')).toBeInTheDocument();
  });

  test('валидация обязательных полей при входе', async () => {
    renderWithRouter(<AuthPage />);
    
    fireEvent.click(screen.getByText('Войти в систему'));
    
    await waitFor(() => {
      expect(api.login).not.toHaveBeenCalled();
    });
  });

  test('успешный вход пользователя', async () => {
    api.login.mockResolvedValue({
      user: { id: 1, email: 'test@example.com' }
    });

    renderWithRouter(<AuthPage />);
    
    // Заполняем форму
    fireEvent.change(screen.getByLabelText('Email адрес'), {
      target: { value: 'test@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Пароль'), {
      target: { value: 'password123' }
    });
    
    // Отправляем форму
    fireEvent.click(screen.getByText('Войти в систему'));
    
    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith('test@example.com', 'password123');
      expect(mockNavigate).toHaveBeenCalledWith('/profile');
    });
  });

  test('успешная регистрация пользователя', async () => {
    api.register.mockResolvedValue({
      id: 1,
      email: 'new@example.com',
      firstName: 'Иван',
      lastName: 'Иванов'
    });
    
    api.login.mockResolvedValue({
      user: { id: 1, email: 'new@example.com' }
    });

    renderWithRouter(<AuthPage />);
    
    // Переключаемся на регистрацию
    fireEvent.click(screen.getByText('Регистрация'));
    
    // Заполняем форму регистрации
    fireEvent.change(screen.getByLabelText('Email адрес'), {
      target: { value: 'new@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Пароль'), {
      target: { value: 'password123' }
    });
    fireEvent.change(screen.getByLabelText('Имя'), {
      target: { value: 'Иван' }
    });
    fireEvent.change(screen.getByLabelText('Фамилия'), {
      target: { value: 'Иванов' }
    });
    
    // Отправляем форму
    fireEvent.click(screen.getByText('Зарегистрироваться'));
    
    await waitFor(() => {
      expect(api.register).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'password123',
        firstName: 'Иван',
        lastName: 'Иванов',
        phone: ''
      });
      expect(api.login).toHaveBeenCalledWith('new@example.com', 'password123');
    });
  });

  test('отображает ошибку при неудачном входе', async () => {
    const errorMessage = 'Неверный email или пароль';
    api.login.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });

    renderWithRouter(<AuthPage />);
    
    // Заполняем форму
    fireEvent.change(screen.getByLabelText('Email адрес'), {
      target: { value: 'wrong@example.com' }
    });
    fireEvent.change(screen.getByLabelText('Пароль'), {
      target: { value: 'wrong' }
    });
    
    // Отправляем форму
    fireEvent.click(screen.getByText('Войти в систему'));
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  test('переключение между вкладками очищает форму', () => {
    renderWithRouter(<AuthPage />);
    
    // Заполняем форму входа
    fireEvent.change(screen.getByLabelText('Email адрес'), {
      target: { value: 'test@example.com' }
    });
    
    // Переключаемся на регистрацию
    fireEvent.click(screen.getByText('Регистрация'));
    
    // Поля должны быть пустыми
    expect(screen.getByLabelText('Email адрес')).toHaveValue('');
  });

  test('отображает тестовые учетные данные в режиме разработки', () => {
    // Сохраняем оригинальный NODE_ENV
    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    
    renderWithRouter(<AuthPage />);
    
    expect(screen.getByText('Тестовые данные для входа:')).toBeInTheDocument();
    expect(screen.getByText('ivan.petrov@mail.ru')).toBeInTheDocument();
    expect(screen.getByText('password123')).toBeInTheDocument();
    
    // Восстанавливаем NODE_ENV
    process.env.NODE_ENV = originalNodeEnv;
  });
});