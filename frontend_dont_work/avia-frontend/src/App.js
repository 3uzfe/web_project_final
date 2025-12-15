// src/App.js
import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { checkAuth } from './api';
import './App.css';

// Импорты страниц
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import FlightsPage from './pages/FlightsPage';
import BookingPage from './pages/BookingPage';
import ProfilePage from './pages/ProfilePage';
import TestPage from './pages/TestPage';

// Импорты компонентов
import Header from './components/Header';

// Контекст авторизации
export const AuthContext = createContext();

// Хук для использования контекста
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const authStatus = await checkAuth();
        setIsAuthenticated(authStatus);
        if (authStatus) {
          // Проверяем, есть ли сохраненные данные пользователя в localStorage
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            setUser(JSON.parse(savedUser));
          } else {
            // Если нет сохраненных данных, создаем базовый профиль
            setUser({ 
              id: Date.now(), 
              email: 'user@example.com',
              firstName: 'Пользователь'
            });
          }
        }
      } catch (error) {
        console.error('Проверка авторизации не удалась:', error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  const login = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    // Сохраняем в localStorage для сохранения состояния при перезагрузке
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('user');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Загрузка приложения...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      <Router>
        <div className="App">
          {/* Шапка приложения - теперь это отдельный компонент */}
          <Header />

          {/* Основной контент */}
          <main className="app-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/flights" element={<FlightsPage />} />
              <Route path="/booking/:id" element={<BookingPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/test" element={<TestPage />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>

          {/* Подвал приложения */}
          <footer className="app-footer">
            <div className="footer-content">
              <p className="footer-text">© 2025 Авиакасса.</p>
              <div className="footer-links">
                <a href="#" className="footer-link">Пользовательское соглашение</a>
                <a href="#" className="footer-link">Политика конфиденциальности</a>
                <a href="#" className="footer-link">Поддержка</a>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;