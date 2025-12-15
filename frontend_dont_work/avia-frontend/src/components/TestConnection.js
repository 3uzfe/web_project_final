// src/components/TestConnection.js
import React, { useState, useEffect } from 'react';
import { testConnection, getFlights, login } from '../api';
import { formatPrice } from '../utils/format';

/**
 * Компонент для тестирования соединения с бэкендом
 * Показывает статус подключения и тестовые данные
 * Используется только в режиме разработки
 */
const TestConnection = () => {
  const [status, setStatus] = useState('Проверка подключения...');
  const [flights, setFlights] = useState([]);
  const [loginResult, setLoginResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Автоматическая проверка при монтировании
  useEffect(() => {
    testBackend();
  }, []);

  // Основная функция тестирования бэкенда
  const testBackend = async () => {
    setLoading(true);
    try {
      // Тест 1: Проверка основного подключения
      const connected = await testConnection();
      
      if (connected) {
        // Тест 2: Получение рейсов
        const flightsData = await getFlights();
        setFlights(flightsData.slice(0, 3)); // Показываем только первые 3 рейса
        
        setStatus(`✅ Подключено к бэкенду. Получено ${flightsData.length} рейсов`);
      } else {
        setStatus('❌ Нет подключения к бэкенду');
      }
    } catch (error) {
      console.error('Тестирование не удалось:', error);
      setStatus(`❌ Ошибка: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Тест авторизации с тестовыми учетными данными
  const testLogin = async () => {
    setLoading(true);
    try {
      // Используем тестовые данные из бэкенда
      const result = await login('ivan.petrov@mail.ru', 'password123');
      setLoginResult({
        success: true,
        message: 'Авторизация успешна',
        data: result
      });
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      setLoginResult({
        success: false,
        message: 'Ошибка авторизации',
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  // Сброс результатов тестирования
  const resetTests = () => {
    setStatus('Проверка подключения...');
    setFlights([]);
    setLoginResult(null);
  };

  return (
    <div className="test-connection card">
      <h3 className="test-title">🧪 Тестирование подключения к бэкенду</h3>
      
      {/* Статус подключения */}
      <div className="test-section">
        <h4>Статус подключения</h4>
        <div className={`status-indicator ${status.includes('✅') ? 'success' : 'error'}`}>
          {status}
        </div>
        <button 
          onClick={testBackend} 
          className="btn btn-secondary"
          disabled={loading}
        >
          {loading ? 'Проверка...' : 'Проверить снова'}
        </button>
      </div>

      {/* Тест получения рейсов */}
      <div className="test-section">
        <h4>Тест получения данных о рейсах</h4>
        <button 
          onClick={testBackend} 
          className="btn btn-secondary"
          disabled={loading}
        >
          Получить рейсы
        </button>
        
        {flights.length > 0 && (
          <div className="test-results">
            <p className="results-title">Получено рейсов: {flights.length}</p>
            <ul className="flights-list">
              {flights.map(flight => (
                <li key={flight.id} className="flight-item">
                  <span className="flight-number">{flight.flight_number}</span>
                  <span className="flight-price">{formatPrice(flight.price)} ₽</span>
                  <span className="flight-seats">{flight.available_seats} мест</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Тест авторизации */}
      <div className="test-section">
        <h4>Тест авторизации пользователя</h4>
        <p className="test-credentials">
          Тестовый пользователь: <code>ivan.petrov@mail.ru</code> / <code>password123</code>
        </p>
        <button 
          onClick={testLogin} 
          className="btn btn-secondary"
          disabled={loading}
        >
          Тестовый вход
        </button>
        
        {loginResult && (
          <div className={`test-results ${loginResult.success ? 'success' : 'error'}`}>
            <p className="results-title">
              {loginResult.success ? '✅ Успешно' : '❌ Ошибка'}: {loginResult.message}
            </p>
            {loginResult.data && (
              <pre className="response-data">
                {JSON.stringify(loginResult.data, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Кнопки управления */}
      <div className="test-actions">
        <button onClick={resetTests} className="btn btn-secondary">
          Сбросить тесты
        </button>
        <p className="test-note">
          Этот компонент используется только для отладки и тестирования в режиме разработки.
        </p>
      </div>
    </div>
  );
};

export default TestConnection;