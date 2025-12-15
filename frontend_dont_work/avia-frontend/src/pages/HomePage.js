// src/pages/HomePage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { POPULAR_ROUTES } from '../constants/airlines';

/**
 * Главная страница приложения
 * Содержит форму поиска рейсов и популярные направления
 */
const HomePage = () => {
  const navigate = useNavigate();
  
  // Параметры поиска с начальными значениями
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    date: new Date().toISOString().split('T')[0] // Сегодняшняя дата по умолчанию
  });

  // Обработка отправки формы поиска
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Валидация обязательных полей
    if (!searchParams.from || !searchParams.to || !searchParams.date) {
      alert('Пожалуйста, заполните все поля для поиска');
      return;
    }
    
    // Переход на страницу результатов с параметрами поиска
    navigate('/flights', { state: { searchParams } });
  };

  // Обновление полей формы
  const handleChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value
    });
  };

  // Установка популярного маршрута по клику
  const setPopularRoute = (from, to) => {
    setSearchParams({
      from,
      to,
      date: new Date().toISOString().split('T')[0] // Сбрасываем на сегодня
    });
  };

  return (
    <div className="home-page">
      {/* Герой-секция с заголовком */}
      <div className="hero-section">
        <h1 className="hero-title">Найдите и забронируйте авиабилеты</h1>
        <p className="hero-subtitle">Быстрый поиск рейсов по России и зарубежным направлениям</p>
      </div>

      {/* Контейнер поиска */}
      <div className="search-container card">
        <h2 className="search-title">Поиск рейсов</h2>
        
        {/* Форма поиска */}
        <form onSubmit={handleSubmit} className="search-form">
          <div className="form-group">
            <label htmlFor="from">Откуда:</label>
            <input
              type="text"
              id="from"
              name="from"
              value={searchParams.from}
              onChange={handleChange}
              placeholder="Например: Москва"
              required
              aria-label="Город отправления"
            />
          </div>

          <div className="form-group">
            <label htmlFor="to">Куда:</label>
            <input
              type="text"
              id="to"
              name="to"
              value={searchParams.to}
              onChange={handleChange}
              placeholder="Например: Сочи"
              required
              aria-label="Город назначения"
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">Дата вылета:</label>
            <input
              type="date"
              id="date"
              name="date"
              value={searchParams.date}
              onChange={handleChange}
              required
              min={new Date().toISOString().split('T')[0]}
              aria-label="Дата вылета"
            />
          </div>

          {/* Кнопка поиска */}
          <button type="submit" className="btn btn-primary btn-search">
            🔍 Найти рейсы
          </button>
        </form>

        {/* Блок популярных направлений */}
        <div className="popular-routes">
          <p className="popular-routes-title">Популярные направления:</p>
          <div className="route-buttons">
            {/* Фиксированные популярные маршруты */}
            <button
              type="button"
              onClick={() => setPopularRoute('Москва', 'Сочи')}
              className="btn btn-secondary route-btn"
            >
              Москва → Сочи
            </button>
            <button
              type="button"
              onClick={() => setPopularRoute('Москва', 'Санкт-Петербург')}
              className="btn btn-secondary route-btn"
            >
              Москва → СПб
            </button>
            <button
              type="button"
              onClick={() => setPopularRoute('Москва', 'Стамбул')}
              className="btn btn-secondary route-btn"
            >
              Москва → Стамбул
            </button>
            
            {/* Дополнительные маршруты из констант */}
            <button
              type="button"
              onClick={() => setPopularRoute('Санкт-Петербург', 'Сочи')}
              className="btn btn-secondary route-btn"
            >
              СПб → Сочи
            </button>
            <button
              type="button"
              onClick={() => setPopularRoute('Москва', 'Дубай')}
              className="btn btn-secondary route-btn"
            >
              Москва → Дубай
            </button>
          </div>
          
          <p className="popular-routes-hint">
            Нажмите на любое направление для быстрого заполнения формы
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;