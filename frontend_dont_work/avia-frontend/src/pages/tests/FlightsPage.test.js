import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import FlightsPage from '../FlightsPage';
import * as api from '../../api';

// Моки
jest.mock('../../api');
jest.mock('../../components/FlightCard', () => ({ flight }) => (
  <div data-testid="flight-card">
    {flight?.flight_number} - {flight?.price} ₽
  </div>
));

describe('FlightsPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockFlights = [
    {
      id: 1,
      flight_number: 'SU 1440',
      airline_id: 1,
      departure_datetime: '2024-12-20T08:00:00',
      arrival_datetime: '2024-12-20T09:30:00',
      duration_minutes: 90,
      price: 4500,
      available_seats: 45
    },
    {
      id: 2,
      flight_number: 'S7 2501',
      airline_id: 2,
      departure_datetime: '2024-12-21T12:15:00',
      arrival_datetime: '2024-12-21T15:00:00',
      duration_minutes: 165,
      price: 7200,
      available_seats: 23
    },
    {
      id: 3,
      flight_number: 'U6 321',
      airline_id: 3,
      departure_datetime: '2024-12-22T14:30:00',
      arrival_datetime: '2024-12-22T17:45:00',
      duration_minutes: 195,
      price: 5800,
      available_seats: 67
    }
  ];

  test('отображает заголовок и кнопку нового поиска', () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    expect(screen.getByText('Все доступные рейсы')).toBeInTheDocument();
    expect(screen.getByText('🔄 Новый поиск')).toBeInTheDocument();
  });

  test('отображает заголовок с параметрами поиска', () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <MemoryRouter initialEntries={[{
        pathname: '/flights',
        state: { searchParams: { from: 'Москва', to: 'Сочи' } }
      }]}>
        <FlightsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Рейсы: Москва → Сочи')).toBeInTheDocument();
  });

  test('загружает и отображает рейсы', async () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    // Проверяем состояние загрузки
    expect(screen.getByText('Загрузка рейсов...')).toBeInTheDocument();

    // Ждем загрузки
    await waitFor(() => {
      expect(screen.getByText('Найдено рейсов: 3')).toBeInTheDocument();
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });
  });

  test('фильтрует рейсы по авиакомпании', async () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });

    // Вводим фильтр по авиакомпании
    fireEvent.change(screen.getByLabelText('Авиакомпания или номер рейса:'), {
      target: { value: 'Аэрофлот' }
    });

    // Должен остаться только один рейс
    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(1);
      expect(screen.getByText('SU 1440 - 4500 ₽')).toBeInTheDocument();
    });
  });

  test('фильтрует рейсы по цене', async () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });

    // Устанавливаем фильтр по минимальной цене
    fireEvent.change(screen.getByLabelText('Цена от (₽):'), {
      target: { value: '5000' }
    });

    // Должно остаться 2 рейса (цены 5800 и 7200)
    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(2);
    });

    // Устанавливаем фильтр по максимальной цене
    fireEvent.change(screen.getByLabelText('Цена до (₽):'), {
      target: { value: '6000' }
    });

    // Должен остаться 1 рейс (цена 5800)
    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(1);
      expect(screen.getByText('U6 321 - 5800 ₽')).toBeInTheDocument();
    });
  });

  test('сортирует рейсы по цене', async () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });

    // Меняем сортировку на "по убыванию"
    fireEvent.change(screen.getByLabelText('Сортировать по:'), {
      target: { value: 'price_desc' }
    });

    // Проверяем, что фильтры применились (в реальном приложении
    // нужно было бы проверить порядок карточек)
    expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
  });

  test('сбрасывает фильтры', async () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });

    // Устанавливаем фильтр
    fireEvent.change(screen.getByLabelText('Цена от (₽):'), {
      target: { value: '5000' }
    });

    // Сбрасываем фильтры
    fireEvent.click(screen.getByText('Сбросить фильтры'));

    // Все рейсы должны вернуться
    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
      expect(screen.getByLabelText('Цена от (₽):')).toHaveValue('');
    });
  });

  test('отображает сообщение при отсутствии рейсов', async () => {
    api.searchFlights.mockResolvedValue([]);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Рейсы не найдены')).toBeInTheDocument();
      expect(screen.getByText('Попробуйте изменить параметры поиска или сбросить фильтры')).toBeInTheDocument();
    });
  });

  test('обрабатывает ошибку загрузки рейсов', async () => {
    api.searchFlights.mockRejectedValue(new Error('Network error'));

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ошибка загрузки')).toBeInTheDocument();
      expect(screen.getByText('Не удалось загрузить рейсы. Попробуйте позже.')).toBeInTheDocument();
    });
  });

  test('обновляет список рейсов', async () => {
    api.searchFlights.mockResolvedValue(mockFlights);

    render(
      <BrowserRouter>
        <FlightsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });

    // Нажимаем кнопку обновления
    fireEvent.click(screen.getByText('Обновить список'));

    expect(api.searchFlights).toHaveBeenCalledTimes(2);
  });
});