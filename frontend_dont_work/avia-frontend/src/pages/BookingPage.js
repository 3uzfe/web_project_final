// src/pages/BookingPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { getFlightById, createBooking } from '../api';
import { formatTime, formatDate, formatPrice, getAirlineName } from '../utils/format';

/**
 * Страница бронирования билета
 * Позволяет заполнить данные пассажира и подтвердить бронирование
 */
const BookingPage = () => {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Данные пассажира
  const [passengerData, setPassengerData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    passportNumber: ''
  });
  
  // Количество пассажиров
  const [passengersCount, setPassengersCount] = useState(1);

  // Загрузка информации о рейсе при монтировании
  useEffect(() => {
    if (flightId) {
      loadFlight();
    } else {
      setError('Номер рейса не указан');
      setLoading(false);
    }
  }, [flightId]);

  // Загрузка данных о рейсе по ID
  const loadFlight = async () => {
    try {
      setLoading(true);
      console.log('Загрузка рейса с ID:', flightId);
      
      // Пробуем получить данные с API
      const data = await getFlightById(flightId);
      console.log('Данные рейса получены:', data);
      setFlight(data);
      
    } catch (error) {
      console.error('Ошибка загрузки рейса:', error);
      setError(`Не удалось загрузить информацию о рейсе. ID: ${flightId}`);
      
      // Используем демо-данные для продолжения работы
      setFlight({
        id: flightId,
        flight_number: 'SU 1440',
        airline_id: 1,
        departure_datetime: '2024-12-20T08:00:00',
        arrival_datetime: '2024-12-20T09:30:00',
        duration_minutes: 90,
        price: 4500,
        available_seats: 45
      });
    } finally {
      setLoading(false);
    }
  };

  // Обработчик изменения данных пассажира
  const handlePassengerChange = (e) => {
    const { name, value } = e.target;
    setPassengerData({
      ...passengerData,
      [name]: value
    });
  };

  // Обработчик подтверждения бронирования
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // Проверка доступности мест
      if (flight.available_seats < passengersCount) {
        setError(`Недостаточно мест. Доступно: ${flight.available_seats}`);
        setSubmitting(false);
        return;
      }

      // Валидация данных пассажира
      if (!passengerData.firstName || !passengerData.lastName || 
          !passengerData.dateOfBirth || !passengerData.passportNumber) {
        setError('Заполните все обязательные поля пассажира');
        setSubmitting(false);
        return;
      }

      // Подготовка данных для бронирования
      const bookingData = {
        userId: user?.id || 1,
        flightId: flight.id,
        passengersCount: passengersCount,
        passengerData: passengerData,
        totalPrice: flight.price * passengersCount,
        status: 'confirmed',
        bookingDate: new Date().toISOString()
      };

      console.log('Отправка данных бронирования:', bookingData);
      
      // Создание бронирования через API
      const booking = await createBooking(bookingData);
      
      // Успешное бронирование - переход в профиль
      navigate('/profile', { 
        state: { 
          bookingSuccess: true,
          bookingReference: booking.bookingReference || `BK${Date.now()}`,
          passengerName: `${passengerData.firstName} ${passengerData.lastName}`
        }
      });
      
    } catch (error) {
      console.error('Ошибка бронирования:', error);
      setError(
        error.response?.data?.message || 
        'Произошла ошибка при бронировании. Пожалуйста, попробуйте еще раз.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Расчет общей стоимости
  const calculateTotalPrice = () => {
    if (!flight) return 0;
    return flight.price * passengersCount;
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Загрузка информации о рейсе...</p>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <h1 className="page-title">Бронирование авиабилета</h1>

      <div className="booking-container">
        {/* Карточка с информацией о рейсе */}
        <div className="flight-info-card card">
          <h3>Информация о рейсе</h3>
          
          <div className="flight-details-grid">
            <div className="detail-item">
              <span className="detail-label">Номер рейса:</span>
              <span className="detail-value">{flight?.flight_number || 'Не указан'}</span>
            </div>
            
            <div className="detail-item">
              <span className="detail-label">Авиакомпания:</span>
              <span className="detail-value">{getAirlineName(flight?.airline_id)}</span>
            </div>
          </div>

          {/* Время вылета и прилета */}
          <div className="flight-timeline">
            <div className="timeline-departure">
              <div className="timeline-time">{formatTime(flight?.departure_datetime)}</div>
              <div className="timeline-label">Вылет</div>
              <div className="timeline-date">{formatDate(flight?.departure_datetime)}</div>
            </div>

            <div className="timeline-duration">
              <div className="duration-text">
                {flight?.duration_minutes ? 
                  `${Math.floor(flight.duration_minutes / 60)}ч ${flight.duration_minutes % 60}м` : 
                  'Время в пути'}
              </div>
              <div className="timeline-line">
                <div className="line"></div>
                <div className="plane-icon">✈️</div>
              </div>
            </div>

            <div className="timeline-arrival">
              <div className="timeline-time">{formatTime(flight?.arrival_datetime)}</div>
              <div className="timeline-label">Прилет</div>
              <div className="timeline-date">{formatDate(flight?.arrival_datetime)}</div>
            </div>
          </div>

          <div className="flight-availability">
            <div className="detail-item">
              <span className="detail-label">Доступно мест:</span>
              <span className={`detail-value ${flight?.available_seats > 10 ? 'available' : 'warning'}`}>
                {flight?.available_seats || 0}
              </span>
            </div>
          </div>
          
          {/* Цена */}
          <div className="flight-price-summary">
            <div className="price-item">
              <span>Цена за 1 билет:</span>
              <span className="price-value">{formatPrice(flight?.price)} ₽</span>
            </div>
          </div>
        </div>

        {/* Форма бронирования */}
        <div className="booking-form-card card">
          <h3>Данные пассажира</h3>

          {error && (
            <div className="message message-error">
              <strong>Ошибка:</strong> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="passengersCount">Количество пассажиров:</label>
              <select
                id="passengersCount"
                value={passengersCount}
                onChange={(e) => setPassengersCount(Number(e.target.value))}
                aria-label="Количество пассажиров"
              >
                {[1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>
                    {num} пассажир{num > 1 ? 'а' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="passenger-fields">
              <div className="form-group">
                <label htmlFor="firstName">Имя пассажира:*</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={passengerData.firstName}
                  onChange={handlePassengerChange}
                  placeholder="Иван"
                  required
                  aria-label="Имя пассажира"
                />
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Фамилия пассажира:*</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={passengerData.lastName}
                  onChange={handlePassengerChange}
                  placeholder="Иванов"
                  required
                  aria-label="Фамилия пассажира"
                />
              </div>

              <div className="form-group">
                <label htmlFor="dateOfBirth">Дата рождения:*</label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={passengerData.dateOfBirth}
                  onChange={handlePassengerChange}
                  required
                  max={new Date().toISOString().split('T')[0]}
                  aria-label="Дата рождения пассажира"
                />
              </div>

              <div className="form-group">
                <label htmlFor="passportNumber">Номер паспорта:*</label>
                <input
                  type="text"
                  id="passportNumber"
                  name="passportNumber"
                  value={passengerData.passportNumber}
                  onChange={handlePassengerChange}
                  placeholder="4512 123456"
                  required
                  aria-label="Номер паспорта пассажира"
                />
              </div>
            </div>

            {/* Итоговая стоимость */}
            <div className="price-summary card">
              <h4>Стоимость бронирования</h4>
              <div className="price-row">
                <span>Цена за 1 билет:</span>
                <span>{formatPrice(flight?.price)} ₽</span>
              </div>
              <div className="price-row">
                <span>Количество пассажиров:</span>
                <span>{passengersCount}</span>
              </div>
              <div className="price-total">
                <span>Итого к оплате:</span>
                <span className="total-price">
                  {formatPrice(calculateTotalPrice())} ₽
                </span>
              </div>
            </div>

            {/* Кнопки действий */}
            <div className="booking-actions">
              <button 
                type="submit" 
                className="btn btn-primary btn-confirm"
                disabled={submitting || !flight}
              >
                {submitting ? 'Оформление...' : '✅ Подтвердить бронирование'}
              </button>
              
              <button 
                type="button"
                onClick={() => navigate(-1)}
                className="btn btn-secondary"
                aria-label="Вернуться к списку рейсов"
              >
                ↩️ Назад к рейсам
              </button>
            </div>

            <p className="form-note">
              * — обязательные поля для заполнения
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;