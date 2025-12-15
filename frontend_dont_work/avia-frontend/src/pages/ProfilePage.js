// src/pages/ProfilePage.js
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { getUserBookings, logout } from '../api';
import { formatDateTime, formatPrice, getStatusInfo } from '../utils/format';

/**
 * Страница личного кабинета пользователя
 * Показывает информацию о пользователе и список бронирований
 */
const ProfilePage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const { user, logout: authLogout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Получение состояния успешного бронирования из навигации
  const bookingSuccess = location.state?.bookingSuccess;
  const bookingReference = location.state?.bookingReference;
  const passengerName = location.state?.passengerName;
  
  // Сообщение об успешной регистрации
  const registrationSuccess = location.state?.registrationSuccess;
  const welcomeMessage = location.state?.welcomeMessage;

  // Загрузка бронирований при монтировании
  useEffect(() => {
    if (user) {
      loadBookings();
    }
  }, [user]);

  // Загрузка бронирований пользователя
  const loadBookings = async () => {
    try {
      setLoading(true);
      // Используем ID пользователя из контекста или заглушку
      const userId = user?.id || 1;
      const data = await getUserBookings(userId);
      setBookings(data);
    } catch (error) {
      console.error('Ошибка загрузки бронирований:', error);
      setError('Не удалось загрузить ваши бронирования');
      // Для демонстрации покажем заглушки
      setBookings(getMockBookings());
    } finally {
      setLoading(false);
    }
  };

  // Мок-данные бронирований для демонстрации
  const getMockBookings = () => {
    return [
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
  };

  // Выход из системы
  const handleLogout = async () => {
    try {
      await logout();
      authLogout();
      navigate('/', { state: { logoutSuccess: true } });
    } catch (error) {
      console.error('Ошибка выхода:', error);
      // Все равно разлогиниваем пользователя локально
      authLogout();
      navigate('/');
    }
  };

  // Подсчет статистики
  const calculateStats = () => {
    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
    const totalSpent = bookings.reduce((sum, booking) => sum + booking.total_price, 0);
    
    return {
      totalBookings,
      confirmedBookings,
      totalSpent,
      averagePrice: totalBookings > 0 ? totalSpent / totalBookings : 0
    };
  };

  const stats = calculateStats();

  return (
    <div className="profile-page">
      {/* Шапка профиля */}
      <div className="profile-header">
        <div>
          <h1 className="profile-title">Личный кабинет</h1>
          {user && (
            <p className="welcome-text">
              {welcomeMessage || `Добро пожаловать, ${user.firstName || user.email || 'Пользователь'}!`}
            </p>
          )}
        </div>
        <button 
          onClick={handleLogout} 
          className="btn btn-secondary"
          aria-label="Выйти из системы"
        >
          Выйти
        </button>
      </div>

      {/* Сообщения об успешных операциях */}
      {bookingSuccess && (
        <div className="message message-success booking-success">
          <h3>✅ Бронирование успешно создано!</h3>
          <p>Номер бронирования: <strong>{bookingReference}</strong></p>
          {passengerName && <p>Пассажир: <strong>{passengerName}</strong></p>}
          <p>Детали бронирования теперь отображаются в вашем профиле.</p>
        </div>
      )}

      {registrationSuccess && (
        <div className="message message-success">
          <h3>🎉 Регистрация успешно завершена!</h3>
          <p>Ваш аккаунт создан и вы вошли в систему.</p>
        </div>
      )}

      <div className="profile-container">
        {/* Боковая панель с информацией о пользователе */}
        <div className="profile-sidebar">
          <div className="profile-card card">
            <h3>Ваш профиль</h3>
            
            <div className="profile-info">
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{user?.email || 'Не указан'}</span>
              </div>
              
              <div className="info-row">
                <span className="info-label">Имя:</span>
                <span className="info-value">{user?.firstName || 'Не указано'}</span>
              </div>
              
              <div className="info-row">
                <span className="info-label">Фамилия:</span>
                <span className="info-value">{user?.lastName || 'Не указано'}</span>
              </div>
              
              {user?.phone && (
                <div className="info-row">
                  <span className="info-label">Телефон:</span>
                  <span className="info-value">{user.phone}</span>
                </div>
              )}
            </div>

            <button 
              onClick={() => navigate('/')} 
              className="btn btn-primary btn-block"
            >
              🎫 Найти новые рейсы
            </button>
          </div>

          {/* Карточка статистики */}
          <div className="stats-card card">
            <h3>📊 Статистика бронирований</h3>
            
            <div className="stats-info">
              <div className="stat-row">
                <span className="stat-label">Всего бронирований:</span>
                <span className="stat-value">{stats.totalBookings}</span>
              </div>
              
              <div className="stat-row">
                <span className="stat-label">Подтвержденных:</span>
                <span className="stat-value">{stats.confirmedBookings}</span>
              </div>
              
              <div className="stat-row">
                <span className="stat-label">Общая сумма:</span>
                <span className="stat-value">{formatPrice(stats.totalSpent)} ₽</span>
              </div>
              
              {stats.totalBookings > 0 && (
                <div className="stat-row">
                  <span className="stat-label">Средний чек:</span>
                  <span className="stat-value">{formatPrice(stats.averagePrice)} ₽</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Основное содержимое - список бронирований */}
        <div className="bookings-content">
          <div className="bookings-header">
            <h2>Мои бронирования</h2>
            <div className="bookings-actions">
              <button 
                onClick={loadBookings}
                className="btn btn-secondary"
                disabled={loading}
                aria-label="Обновить список бронирований"
              >
                {loading ? 'Обновление...' : '🔄 Обновить'}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Загрузка ваших бронирований...</p>
            </div>
          ) : error ? (
            <div className="message message-error">
              <h3>Ошибка загрузки</h3>
              <p>{error}</p>
              <p className="small-text">Отображаются демонстрационные данные</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="no-bookings card">
              <h3>У вас пока нет бронирований</h3>
              <p>Найдите и забронируйте свой первый рейс!</p>
              <button onClick={() => navigate('/')} className="btn btn-primary">
                Найти рейсы
              </button>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map(booking => {
                const status = getStatusInfo(booking.status);
                return (
                  <div key={booking.id} className="booking-card card">
                    {/* Заголовок карточки бронирования */}
                    <div className="booking-header">
                      <div>
                        <h3 className="booking-title">
                          Бронирование #{booking.booking_reference}
                        </h3>
                        <p className="booking-date">
                          Создано: {formatDateTime(booking.created_at)}
                        </p>
                        {booking.passenger_name && (
                          <p className="booking-passenger">
                            Пассажир: <strong>{booking.passenger_name}</strong>
                          </p>
                        )}
                      </div>
                      
                      <span 
                        className="status-badge" 
                        style={{ backgroundColor: status.bg, color: status.color }}
                        aria-label={`Статус: ${status.text}`}
                      >
                        {status.text}
                      </span>
                    </div>

                    {/* Детали бронирования */}
                    <div className="booking-details">
                      <div className="detail-column">
                        <div className="detail-label">Номер рейса</div>
                        <div className="detail-value">
                          {booking.flight_number || `Рейс #${booking.flight_id}`}
                        </div>
                      </div>
                      
                      <div className="detail-column">
                        <div className="detail-label">Кол-во пассажиров</div>
                        <div className="detail-value">
                          {booking.passengers_count} чел.
                        </div>
                      </div>
                      
                      <div className="detail-column">
                        <div className="detail-label">Общая сумма</div>
                        <div className="detail-value price-value">
                          {formatPrice(booking.total_price)} ₽
                        </div>
                      </div>
                    </div>

                    {/* Действия с бронированием */}
                    <div className="booking-actions">
                      {booking.status === 'confirmed' && (
                        <button 
                          className="btn btn-secondary"
                          onClick={() => alert('Функция отмены бронирования находится в разработке')}
                        >
                          Отменить бронирование
                        </button>
                      )}
                      
                      <button 
                        className="btn"
                        onClick={() => {
                          const message = `
                            Детали бронирования:
                            
                            Номер: ${booking.booking_reference}
                            Статус: ${status.text}
                            Рейс: ${booking.flight_number}
                            Пассажиров: ${booking.passengers_count}
                            Сумма: ${formatPrice(booking.total_price)} ₽
                            Дата создания: ${formatDateTime(booking.created_at)}
                            
                            Для получения полной информации обратитесь в службу поддержки.
                          `;
                          alert(message);
                        }}
                        aria-label="Показать детали бронирования"
                      >
                        📄 Подробнее
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;