// src/components/FlightCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import { formatTime, formatShortDate, formatDuration, formatPrice, getAirlineName } from '../utils/format';

/**
 * Карточка рейса для отображения в списке
 * Показывает основную информацию о рейсе и кнопку бронирования
 */
const FlightCard = ({ flight }) => {
  // Безопасная проверка наличия рейса
  if (!flight) {
    return (
      <div className="card flight-card">
        <p className="text-gray-500">Информация о рейсе недоступна</p>
      </div>
    );
  }

  return (
    <div className="card flight-card">
      {/* Заголовок карточки с номером рейса и ценой */}
      <div className="flight-header">
        <div>
          <h3 className="flight-number">{flight.flight_number || 'Рейс'}</h3>
          <p className="airline-name">{getAirlineName(flight.airline_id)}</p>
        </div>
        <div className="flight-price">
          <div className="price">{formatPrice(flight.price)} ₽</div>
          <p className="price-label">за пассажира</p>
        </div>
      </div>

      {/* Детали рейса: время вылета/прилета, длительность */}
      <div className="flight-details">
        <div className="departure">
          <div className="time">{formatTime(flight.departure_datetime)}</div>
          <div className="label">Вылет</div>
        </div>

        <div className="duration">
          <div className="duration-text">{formatDuration(flight.duration_minutes)}</div>
          <div className="flight-line">
            <div className="line"></div>
            <div className="plane">✈️</div>
          </div>
          <div className="date">{formatShortDate(flight.departure_datetime)}</div>
        </div>

        <div className="arrival">
          <div className="time">{formatTime(flight.arrival_datetime)}</div>
          <div className="label">Прилет</div>
        </div>
      </div>

      {/* Футер с информацией о местах и кнопкой бронирования */}
      <div className="flight-footer">
        <div className="seats-info">
          <span className={`seats-badge ${flight.available_seats > 10 ? 'available' : 'low'}`}>
            {flight.available_seats > 0 
              ? `${flight.available_seats} мест доступно`
              : 'Мест нет'}
          </span>
        </div>
        
        {/* Кнопка перехода к бронированию */}
        {flight.available_seats > 0 ? (
          <Link to={`/booking/${flight.id}`} className="btn btn-primary">
            Выбрать рейс
          </Link>
        ) : (
          <button className="btn btn-secondary" disabled>
            Рейс заполнен
          </button>
        )}
      </div>
    </div>
  );
};

export default FlightCard;