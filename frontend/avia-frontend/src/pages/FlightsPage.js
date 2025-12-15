// src/pages/FlightsPage.js
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FlightCard from '../components/FlightCard';
import { searchFlights } from '../api';
import { getAirlineName } from '../utils/format';

/**
 * Страница результатов поиска рейсов
 * Отображает список рейсов с фильтрами и сортировкой
 */
const FlightsPage = () => {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Фильтры по умолчанию
  const [filters, setFilters] = useState({
    airline: '',
    minPrice: '',
    maxPrice: '',
    sortBy: 'price'
  });

  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = location.state?.searchParams || {};

  // Загрузка рейсов при монтировании компонента
  useEffect(() => {
    loadFlights();
  }, []);

  // Применение фильтров при их изменении
  useEffect(() => {
    applyFilters();
  }, [filters, flights]);

  // Загрузка рейсов с API
  const loadFlights = async () => {
    try {
      setLoading(true);
      const data = await searchFlights();
      
      // Добавляем дополнительную информацию для отображения
      const flightsWithDetails = data.map(flight => ({
        ...flight,
        airline_name: getAirlineName(flight.airline_id)
      }));
      
      setFlights(flightsWithDetails);
      setFilteredFlights(flightsWithDetails);
      setError('');
    } catch (error) {
      console.error('Ошибка загрузки рейсов:', error);
      setError('Не удалось загрузить рейсы. Попробуйте позже.');
      // Для демонстрации используем мок-данные
      setFlights(getMockFlights());
      setFilteredFlights(getMockFlights());
    } finally {
      setLoading(false);
    }
  };

  // Применение фильтров и сортировки
  const applyFilters = () => {
    let result = [...flights];

    // Фильтр по названию авиакомпании
    if (filters.airline) {
      result = result.filter(flight => 
        getAirlineName(flight.airline_id).toLowerCase().includes(filters.airline.toLowerCase()) ||
        (flight.flight_number && flight.flight_number.toLowerCase().includes(filters.airline.toLowerCase()))
      );
    }

    // Фильтр по минимальной цене
    if (filters.minPrice) {
      const minPrice = Number(filters.minPrice);
      if (!isNaN(minPrice)) {
        result = result.filter(flight => flight.price >= minPrice);
      }
    }

    // Фильтр по максимальной цене
    if (filters.maxPrice) {
      const maxPrice = Number(filters.maxPrice);
      if (!isNaN(maxPrice)) {
        result = result.filter(flight => flight.price <= maxPrice);
      }
    }

    // Сортировка результатов
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'time':
          return new Date(a.departure_datetime) - new Date(b.departure_datetime);
        case 'duration':
          return a.duration_minutes - b.duration_minutes;
        default:
          return 0;
      }
    });

    setFilteredFlights(result);
  };

  // Обработчик изменения фильтров
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  // Сброс всех фильтров к значениям по умолчанию
  const clearFilters = () => {
    setFilters({
      airline: '',
      minPrice: '',
      maxPrice: '',
      sortBy: 'price'
    });
  };

  // Мок-данные для демонстрации (если API недоступен)
  const getMockFlights = () => {
    return [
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
  };

  return (
    <div className="flights-page">
      {/* Заголовок страницы */}
      <div className="flights-header">
        <h1>
          {searchParams.from && searchParams.to 
            ? `Рейсы: ${searchParams.from} → ${searchParams.to}`
            : 'Все доступные рейсы'
          }
        </h1>
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          🔄 Новый поиск
        </button>
      </div>

      <div className="flights-container">
        {/* Боковая панель с фильтрами */}
        <div className="filters-sidebar">
          <div className="card filters-card">
            <h3>Фильтры и сортировка</h3>
            
            <div className="form-group">
              <label htmlFor="airline">Авиакомпания или номер рейса:</label>
              <input
                type="text"
                id="airline"
                name="airline"
                value={filters.airline}
                onChange={handleFilterChange}
                placeholder="SU, Аэрофлот, S7..."
                aria-label="Фильтр по авиакомпании"
              />
            </div>

            <div className="price-filters">
              <div className="form-group">
                <label htmlFor="minPrice">Цена от (₽):</label>
                <input
                  type="number"
                  id="minPrice"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                  placeholder="0"
                  min="0"
                  aria-label="Минимальная цена"
                />
              </div>

              <div className="form-group">
                <label htmlFor="maxPrice">Цена до (₽):</label>
                <input
                  type="number"
                  id="maxPrice"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                  placeholder="100000"
                  min="0"
                  aria-label="Максимальная цена"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="sortBy">Сортировать по:</label>
              <select
                id="sortBy"
                name="sortBy"
                value={filters.sortBy}
                onChange={handleFilterChange}
                aria-label="Сортировка результатов"
              >
                <option value="price">Цена (по возрастанию)</option>
                <option value="price_desc">Цена (по убыванию)</option>
                <option value="time">Время вылета</option>
                <option value="duration">Длительность перелета</option>
              </select>
            </div>

            <div className="filter-actions">
              <button onClick={clearFilters} className="btn btn-secondary btn-block">
                Сбросить фильтры
              </button>
              <button onClick={loadFlights} className="btn btn-secondary btn-block">
                Обновить список
              </button>
            </div>
          </div>
        </div>

        {/* Основной контент - список рейсов */}
        <div className="flights-list">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Загрузка рейсов...</p>
            </div>
          ) : error ? (
            <div className="message message-error">
              <h3>Ошибка загрузки</h3>
              <p>{error}</p>
              <p className="small-text">Используются демонстрационные данные</p>
            </div>
          ) : filteredFlights.length === 0 ? (
            <div className="no-flights card">
              <h3>Рейсы не найдены</h3>
              <p>Попробуйте изменить параметры поиска или сбросить фильтры</p>
              <button onClick={clearFilters} className="btn btn-primary">
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <>
              <div className="flights-summary">
                <span className="flights-count">Найдено рейсов: <strong>{filteredFlights.length}</strong></span>
                {searchParams.date && (
                  <span className="search-date">Дата: {new Date(searchParams.date).toLocaleDateString('ru-RU')}</span>
                )}
              </div>
              
              {/* Список карточек рейсов */}
              <div className="flights-grid">
                {filteredFlights.map(flight => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FlightsPage;