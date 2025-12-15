import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import HomePage from '../HomePage';

// Мок useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('HomePage Component', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('отображает заголовок и форму поиска', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    expect(screen.getByText('Найдите и забронируйте авиабилеты')).toBeInTheDocument();
    expect(screen.getByText('Быстрый поиск рейсов по России и зарубежным направлениям')).toBeInTheDocument();
    
    // Проверяем поля формы
    expect(screen.getByLabelText('Город отправления')).toBeInTheDocument();
    expect(screen.getByLabelText('Город назначения')).toBeInTheDocument();
    expect(screen.getByLabelText('Дата вылета')).toBeInTheDocument();
  });

  test('валидация обязательных полей формы', async () => {
    // Мок функции alert
    const mockAlert = jest.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // Нажимаем кнопку поиска без заполнения полей
    fireEvent.click(screen.getByText('🔍 Найти рейсы'));

    expect(mockAlert).toHaveBeenCalledWith('Пожалуйста, заполните все поля для поиска');
    
    mockAlert.mockRestore();
  });

  test('обработка популярных маршрутов', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // Нажимаем кнопку популярного маршрута
    fireEvent.click(screen.getByText('Москва → Сочи'));
    
    // Проверяем, что поля заполнились
    expect(screen.getByLabelText('Город отправления')).toHaveValue('Москва');
    expect(screen.getByLabelText('Город назначения')).toHaveValue('Сочи');
  });

  test('успешная отправка формы поиска', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // Заполняем форму
    fireEvent.change(screen.getByLabelText('Город отправления'), {
      target: { value: 'Москва' }
    });
    fireEvent.change(screen.getByLabelText('Город назначения'), {
      target: { value: 'Сочи' }
    });
    fireEvent.change(screen.getByLabelText('Дата вылета'), {
      target: { value: '2024-12-20' }
    });

    // Отправляем форму
    fireEvent.click(screen.getByText('🔍 Найти рейсы'));

    // Проверяем навигацию
    expect(mockNavigate).toHaveBeenCalledWith('/flights', {
      state: { searchParams: { from: 'Москва', to: 'Сочи', date: '2024-12-20' } }
    });
  });
});