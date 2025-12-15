import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import BookingPage from '../BookingPage';
import * as api from '../../api';

// Моки
jest.mock('../../api');
jest.mock('../../App', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'test@example.com' }
  })
}));

describe('BookingPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockFlight = {
    id: 1,
    flight_number: 'SU 1440',
    airline_id: 1,
    departure_datetime: '2024-12-20T08:00:00',
    arrival_datetime: '2024-12-20T09:30:00',
    duration_minutes: 90,
    price: 4500,
    available_seats: 45
  };

  test('отображает состояние загрузки', () => {
    api.getFlightById.mockResolvedValue(mockFlight);

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Загрузка информации о рейсе...')).toBeInTheDocument();
  });

  test('загружает и отображает информацию о рейсе', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Бронирование авиабилета')).toBeInTheDocument();
      expect(screen.getByText('SU 1440')).toBeInTheDocument();
      expect(screen.getByText('Аэрофлот')).toBeInTheDocument();
      expect(screen.getByText('4 500 ₽')).toBeInTheDocument();
      expect(screen.getByText('45 мест доступно')).toBeInTheDocument();
    });
  });

  test('отображает форму бронирования', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Данные пассажира')).toBeInTheDocument();
      expect(screen.getByLabelText('Количество пассажиров:')).toBeInTheDocument();
      expect(screen.getByLabelText('Имя пассажира:*')).toBeInTheDocument();
      expect(screen.getByLabelText('Фамилия пассажира:*')).toBeInTheDocument();
      expect(screen.getByLabelText('Дата рождения:*')).toBeInTheDocument();
      expect(screen.getByLabelText('Номер паспорта:*')).toBeInTheDocument();
    });
  });

  test('рассчитывает итоговую стоимость', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('4 500 ₽')).toBeInTheDocument(); // Цена за билет
      expect(screen.getByText('4 500 ₽')).toBeInTheDocument(); // Итог за 1 пассажира
    });

    // Меняем количество пассажиров
    fireEvent.change(screen.getByLabelText('Количество пассажиров:'), {
      target: { value: '2' }
    });

    expect(screen.getByText('9 000 ₽')).toBeInTheDocument(); // Итог за 2 пассажиров
  });

  test('валидация обязательных полей пассажира', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);
    api.createBooking.mockResolvedValue({ bookingReference: 'ABC12345' });

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Подтвердить бронирование')).toBeInTheDocument();
    });

    // Пытаемся отправить форму без данных
    fireEvent.click(screen.getByText('✅ Подтвердить бронирование'));

    await waitFor(() => {
      expect(api.createBooking).not.toHaveBeenCalled();
      expect(screen.getByText('Заполните все обязательные поля пассажира')).toBeInTheDocument();
    });
  });

  test('успешное бронирование рейса', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);
    api.createBooking.mockResolvedValue({ bookingReference: 'ABC12345' });

    const mockNavigate = jest.fn();
    jest.mock('react-router-dom', () => ({
      ...jest.requireActual('react-router-dom'),
      useNavigate: () => mockNavigate,
    }));

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Подтвердить бронирование')).toBeInTheDocument();
    });

    // Заполняем форму
    fireEvent.change(screen.getByLabelText('Имя пассажира:*'), {
      target: { value: 'Иван' }
    });
    fireEvent.change(screen.getByLabelText('Фамилия пассажира:*'), {
      target: { value: 'Иванов' }
    });
    fireEvent.change(screen.getByLabelText('Дата рождения:*'), {
      target: { value: '1990-01-01' }
    });
    fireEvent.change(screen.getByLabelText('Номер паспорта:*'), {
      target: { value: '4512 123456' }
    });

    // Отправляем форму
    fireEvent.click(screen.getByText('✅ Подтвердить бронирование'));

    await waitFor(() => {
      expect(api.createBooking).toHaveBeenCalledWith({
        userId: 1,
        flightId: 1,
        passengersCount: 1,
        passengerData: {
          firstName: 'Иван',
          lastName: 'Иванов',
          dateOfBirth: '1990-01-01',
          passportNumber: '4512 123456'
        },
        totalPrice: 4500,
        status: 'confirmed',
        bookingDate: expect.any(String)
      });
    });
  });

  test('обрабатывает ошибку при бронировании', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);
    api.createBooking.mockRejectedValue(new Error('Booking failed'));

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Подтвердить бронирование')).toBeInTheDocument();
    });

    // Заполняем форму
    fireEvent.change(screen.getByLabelText('Имя пассажира:*'), {
      target: { value: 'Иван' }
    });
    fireEvent.change(screen.getByLabelText('Фамилия пассажира:*'), {
      target: { value: 'Иванов' }
    });
    fireEvent.change(screen.getByLabelText('Дата рождения:*'), {
      target: { value: '1990-01-01' }
    });
    fireEvent.change(screen.getByLabelText('Номер паспорта:*'), {
      target: { value: '4512 123456' }
    });

    // Отправляем форму
    fireEvent.click(screen.getByText('✅ Подтвердить бронирование'));

    await waitFor(() => {
      expect(screen.getByText(/Произошла ошибка при бронировании/)).toBeInTheDocument();
    });
  });

  test('проверяет доступность мест', async () => {
    const flightWithFewSeats = {
      ...mockFlight,
      available_seats: 1
    };
    
    api.getFlightById.mockResolvedValue(flightWithFewSeats);

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Данные пассажира')).toBeInTheDocument();
    });

    // Пытаемся выбрать 2 пассажира при 1 доступном месте
    fireEvent.change(screen.getByLabelText('Количество пассажиров:'), {
      target: { value: '2' }
    });

    // Заполняем форму
    fireEvent.change(screen.getByLabelText('Имя пассажира:*'), {
      target: { value: 'Иван' }
    });
    fireEvent.change(screen.getByLabelText('Фамилия пассажира:*'), {
      target: { value: 'Иванов' }
    });
    fireEvent.change(screen.getByLabelText('Дата рождения:*'), {
      target: { value: '1990-01-01' }
    });
    fireEvent.change(screen.getByLabelText('Номер паспорта:*'), {
      target: { value: '4512 123456' }
    });

    // Отправляем форму
    fireEvent.click(screen.getByText('✅ Подтвердить бронирование'));

    await waitFor(() => {
      expect(screen.getByText('Недостаточно мест. Доступно: 1')).toBeInTheDocument();
      expect(api.createBooking).not.toHaveBeenCalled();
    });
  });

  test('обрабатывает ошибку загрузки рейса', async () => {
    api.getFlightById.mockRejectedValue(new Error('Flight not found'));

    render(
      <MemoryRouter initialEntries={['/booking/999']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Не удалось загрузить информацию о рейсе/)).toBeInTheDocument();
    });
  });

  test('кнопка "Назад к рейсам" работает', async () => {
    api.getFlightById.mockResolvedValue(mockFlight);

    render(
      <MemoryRouter initialEntries={['/booking/1']}>
        <BookingPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('↩️ Назад к рейсам')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('↩️ Назад к рейсам'));
    
    // В реальном приложении это бы вызвало navigate(-1)
  });
});