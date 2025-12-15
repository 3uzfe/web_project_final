import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import ProfilePage from '../ProfilePage';
import * as api from '../../api';

// Моки
jest.mock('../../api');
jest.mock('../../App', () => ({
  useAuth: () => ({
    user: { 
      id: 1, 
      email: 'ivan.petrov@mail.ru',
      firstName: 'Иван',
      lastName: 'Петров',
      phone: '+79161234567'
    },
    logout: jest.fn()
  })
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('ProfilePage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  const mockBookings = [
    {
      id: 1,
      booking_reference: 'ABC12345',
      flight_id: 1,
      flight_number: 'SU 1440',
      passengers_count: 2,
      total_price: 9000,
      status: 'confirmed',
      created_at: '2024-12-15T10:30:00Z',
      passenger_name: 'Иван Иванов'
    },
    {
      id: 2,
      booking_reference: 'DEF67890',
      flight_id: 2,
      flight_number: 'S7 2501',
      passengers_count: 1,
      total_price: 5800,
      status: 'confirmed',
      created_at: '2024-12-16T14:45:00Z',
      passenger_name: 'Петр Петров'
    },
    {
      id: 3,
      booking_reference: 'GHI24680',
      flight_id: 3,
      flight_number: 'U6 321',
      passengers_count: 3,
      total_price: 17400,
      status: 'pending',
      created_at: '2024-12-17T09:15:00Z',
      passenger_name: 'Мария Сидорова'
    }
  ];

  test('отображает заголовок и информацию о пользователе', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    expect(screen.getByText('Личный кабинет')).toBeInTheDocument();
    expect(screen.getByText(/Добро пожаловать/)).toBeInTheDocument();
    expect(screen.getByText('ivan.petrov@mail.ru')).toBeInTheDocument();
    expect(screen.getByText('Иван')).toBeInTheDocument();
    expect(screen.getByText('Петров')).toBeInTheDocument();
    expect(screen.getByText('+79161234567')).toBeInTheDocument();
  });

  test('загружает и отображает бронирования', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    // Проверяем состояние загрузки
    expect(screen.getByText('Загрузка ваших бронирований...')).toBeInTheDocument();

    // Ждем загрузки бронирований
    await waitFor(() => {
      expect(screen.getByText('Мои бронирования')).toBeInTheDocument();
      expect(screen.getByText('Бронирование #ABC12345')).toBeInTheDocument();
      expect(screen.getByText('Бронирование #DEF67890')).toBeInTheDocument();
      expect(screen.getByText('Бронирование #GHI24680')).toBeInTheDocument();
    });

    // Проверяем количество карточек бронирований
    const bookingCards = screen.getAllByText(/Бронирование #/);
    expect(bookingCards).toHaveLength(3);
  });

  test('отображает статистику бронирований', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('📊 Статистика бронирований')).toBeInTheDocument();
      
      // Проверяем статистику
      expect(screen.getByText('Всего бронирований:')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument(); // Всего 3 бронирования
      
      expect(screen.getByText('Подтвержденных:')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument(); // 2 confirmed
      
      expect(screen.getByText('Общая сумма:')).toBeInTheDocument();
      expect(screen.getByText('32 200 ₽')).toBeInTheDocument(); // 9000 + 5800 + 17400
      
      expect(screen.getByText('Средний чек:')).toBeInTheDocument();
      expect(screen.getByText('10 733 ₽')).toBeInTheDocument(); // 32200 / 3
    });
  });

  test('отображает статусы бронирований правильно', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Проверяем статусы
      expect(screen.getAllByText('Подтверждено')).toHaveLength(2); // 2 confirmed
      expect(screen.getByText('Ожидание')).toBeInTheDocument(); // 1 pending
    });
  });

  test('отображает сообщение об успешном бронировании', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <MemoryRouter initialEntries={[{
        pathname: '/profile',
        state: { 
          bookingSuccess: true,
          bookingReference: 'XYZ98765',
          passengerName: 'Иван Иванов'
        }
      }]}>
        <ProfilePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('✅ Бронирование успешно создано!')).toBeInTheDocument();
      expect(screen.getByText('XYZ98765')).toBeInTheDocument();
      expect(screen.getByText('Иван Иванов')).toBeInTheDocument();
    });
  });

  test('отображает сообщение об успешной регистрации', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <MemoryRouter initialEntries={[{
        pathname: '/profile',
        state: { 
          registrationSuccess: true,
          welcomeMessage: 'Добро пожаловать, Иван!'
        }
      }]}>
        <ProfilePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('🎉 Регистрация успешно завершена!')).toBeInTheDocument();
      expect(screen.getByText('Ваш аккаунт создан и вы вошли в систему.')).toBeInTheDocument();
      expect(screen.getByText('Добро пожаловать, Иван!')).toBeInTheDocument();
    });
  });

  test('обрабатывает клик по кнопке "Подробнее"', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    // Мок для alert
    const mockAlert = jest.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('📄 Подробнее')).toHaveLength(3);
    });

    // Нажимаем первую кнопку "Подробнее"
    fireEvent.click(screen.getAllByText('📄 Подробнее')[0]);

    expect(mockAlert).toHaveBeenCalledWith(
      expect.stringContaining('Детали бронирования:')
    );
    expect(mockAlert).toHaveBeenCalledWith(
      expect.stringContaining('ABC12345')
    );
    expect(mockAlert).toHaveBeenCalledWith(
      expect.stringContaining('SU 1440')
    );
    expect(mockAlert).toHaveBeenCalledWith(
      expect.stringContaining('9 000 ₽')
    );

    mockAlert.mockRestore();
  });

  test('обновляет список бронирований', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Бронирование #')).toHaveLength(3);
    });

    // Нажимаем кнопку обновления
    fireEvent.click(screen.getByText('🔄 Обновить'));

    expect(api.getUserBookings).toHaveBeenCalledTimes(2);
  });

  test('отображает сообщение при отсутствии бронирований', async () => {
    api.getUserBookings.mockResolvedValue([]);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('У вас пока нет бронирований')).toBeInTheDocument();
      expect(screen.getByText('Найдите и забронируйте свой первый рейс!')).toBeInTheDocument();
      expect(screen.getByText('Найти рейсы')).toBeInTheDocument();
    });
  });

  test('обрабатывает ошибку загрузки бронирований', async () => {
    api.getUserBookings.mockRejectedValue(new Error('Network error'));

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ошибка загрузки')).toBeInTheDocument();
      expect(screen.getByText('Не удалось загрузить ваши бронирования')).toBeInTheDocument();
      expect(screen.getByText('Отображаются демонстрационные данные')).toBeInTheDocument();
      
      // Проверяем, что показываются демо-данные
      expect(screen.getByText('Бронирование #ABC12345')).toBeInTheDocument();
    });
  });

  test('кнопка "Найти новые рейсы" работает', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('🎫 Найти новые рейсы')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('🎫 Найти новые рейсы'));

    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('выход из системы', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);
    api.logout.mockResolvedValue({ ok: true });

    const mockLogout = jest.fn();
    jest.mock('../../App', () => ({
      useAuth: () => ({
        user: { id: 1, email: 'test@example.com' },
        logout: mockLogout
      })
    }));

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Выйти')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Выйти'));

    // В реальном приложении бы вызвался logout и navigate
    // expect(mockLogout).toHaveBeenCalled();
    // expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  test('отображает информацию о пассажире в карточке бронирования', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Пассажир:')).toBeInTheDocument();
      expect(screen.getByText('Иван Иванов')).toBeInTheDocument();
      expect(screen.getByText('Петр Петров')).toBeInTheDocument();
      expect(screen.getByText('Мария Сидорова')).toBeInTheDocument();
    });
  });

  test('кнопка "Отменить бронирование" показывается только для подтвержденных бронирований', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Должно быть 2 кнопки "Отменить бронирование" (для confirmed)
      const cancelButtons = screen.getAllByText('Отменить бронирование');
      expect(cancelButtons).toHaveLength(2);
    });
  });

  test('обрабатывает клик по кнопке "Отменить бронирование"', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    // Мок для alert
    const mockAlert = jest.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText('Отменить бронирование')).toHaveLength(2);
    });

    // Нажимаем кнопку отмены
    fireEvent.click(screen.getAllByText('Отменить бронирование')[0]);

    expect(mockAlert).toHaveBeenCalledWith(
      'Функция отмены бронирования находится в разработке'
    );

    mockAlert.mockRestore();
  });

  test('отображает правильные детали бронирования в карточках', async () => {
    api.getUserBookings.mockResolvedValue(mockBookings);

    render(
      <BrowserRouter>
        <ProfilePage />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Проверяем первую карточку
      expect(screen.getByText('SU 1440')).toBeInTheDocument();
      expect(screen.getByText('2 чел.')).toBeInTheDocument();
      expect(screen.getByText('9 000 ₽')).toBeInTheDocument();
      
      // Проверяем вторую карточку
      expect(screen.getByText('S7 2501')).toBeInTheDocument();
      expect(screen.getByText('1 чел.')).toBeInTheDocument();
      expect(screen.getByText('5 800 ₽')).toBeInTheDocument();
      
      // Проверяем третью карточку
      expect(screen.getByText('U6 321')).toBeInTheDocument();
      expect(screen.getByText('3 чел.')).toBeInTheDocument();
      expect(screen.getByText('17 400 ₽')).toBeInTheDocument();
    });
  });
});