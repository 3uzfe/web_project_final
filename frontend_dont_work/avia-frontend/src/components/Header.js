// src/components/Header.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

/**
 * Компонент шапки сайта
 * Отображает навигацию и информацию о пользователе
 */
const Header = () => {
  const { isAuthenticated, user, logout: authLogout } = useAuth();
  const navigate = useNavigate();

  // Обработчик выхода из системы
  const handleLogout = () => {
    authLogout();
    navigate('/');
  };

  return (
    <header className="app-header">
      <div className="header-content">
        {/* Логотип и название сайта */}
        <Link to="/" className="logo">
          <span className="logo-icon">✈️</span>
          <span className="logo-text">Авиакасса</span>
        </Link>

        {/* Основная навигация */}
        <nav className="main-nav">
          <Link to="/" className="nav-link">
            🏠 Главная
          </Link>
          
          <Link to="/flights" className="nav-link">
            🔍 Поиск рейсов
          </Link>

          {/* Условный рендеринг в зависимости от авторизации */}
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="nav-link">
                👤 Мой профиль
              </Link>
              <div className="user-info">
                <span className="user-email">{user?.email || 'Пользователь'}</span>
                <button 
                  onClick={handleLogout} 
                  className="btn btn-logout"
                  aria-label="Выйти из системы"
                >
                  Выйти
                </button>
              </div>
            </>
          ) : (
            <Link to="/auth" className="nav-link">
              🔑 Вход / Регистрация
            </Link>
          )}

          {/* Ссылка на тестовую страницу (только для разработки) */}
          {process.env.NODE_ENV === 'development' && (
            <Link to="/test" className="nav-link test-link">
              🧪 Тест API
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;