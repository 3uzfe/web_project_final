import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import FlightCard from '../FlightCard';

// Мок данных рейса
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

// Обертка для компонентов с роутингом
const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('FlightCard Component', () => {
  test('отображает информацию о рейсе', () => {
    renderWithRouter(<FlightCard flight={mockFlight} />);
    
    // Проверяем основные элементы
    expect(screen.getByText('SU 1440')).toBeInTheDocument();
    expect(screen.getByText('Аэрофлот')).toBeInTheDocument();
    expect(screen.getByText('4 500 ₽')).toBeInTheDocument();
    expect(screen.getByText('45 мест доступно')).toBeInTheDocument();
  });

  test('отображает время вылета и прилета', () => {
    renderWithRouter(<FlightCard flight={mockFlight} />);
    
    expect(screen.getByText('08:00')).toBeInTheDocument();
    expect(screen.getByText('09:30')).toBeInTheDocument();
  });

  test('показывает кнопку бронирования при наличии мест', () => {
    renderWithRouter(<FlightCard flight={mockFlight} />);
    
    expect(screen.getByText('Выбрать рейс')).toBeInTheDocument();
  });

  test('показывает сообщение при отсутствии мест', () => {
    const fullFlight = { ...mockFlight, available_seats: 0 };
    renderWithRouter(<FlightCard flight={fullFlight} />);
    
    expect(screen.getByText('Рейс заполнен')).toBeInTheDocument();
    expect(screen.getByText('Рейс заполнен')).toBeDisabled();
  });

  test('корректно обрабатывает отсутствие данных', () => {
    renderWithRouter(<FlightCard flight={null} />);
    
    expect(screen.getByText('Информация о рейсе недоступна')).toBeInTheDocument();
  });
});