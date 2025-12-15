// src/pages/TestPage.js
import React, { useState, useEffect } from 'react';
import { testConnection, getFlights, login } from '../api';

const TestPage = () => {
  const [connectionStatus, setConnectionStatus] = useState('Проверяем...');
  const [flights, setFlights] = useState([]);
  const [loginResult, setLoginResult] = useState(null);

  useEffect(() => {
    testBackend();
  }, []);

  const testBackend = async () => {
    const connected = await testConnection();
    setConnectionStatus(connected ? '✅ Подключено' : '❌ Ошибка подключения');
  };

  const testGetFlights = async () => {
    try {
      const data = await getFlights();
      setFlights(data.slice(0, 3)); // Покажем только 3 рейса
    } catch (error) {
      console.error('Error getting flights:', error);
      setFlights([]);
    }
  };

  const testLogin = async () => {
    try {
      // Используем тестовые данные из бэкенда
      const result = await login('ivan.petrov@mail.ru', 'password123');
      setLoginResult(result);
    } catch (error) {
      console.error('Login error:', error);
      setLoginResult({ error: error.message });
    }
  };

  return (
    <div className="form-container">
      <h1>Тестирование бэкенда</h1>
      
      <div className="card mb-3">
        <h3>Статус подключения</h3>
        <p>{connectionStatus}</p>
        <button onClick={testBackend} className="btn">
          Проверить снова
        </button>
      </div>

      <div className="card mb-3">
        <h3>Тест получения рейсов</h3>
        <button onClick={testGetFlights} className="btn mb-2">
          Получить рейсы
        </button>
        {flights.length > 0 && (
          <div>
            <p>Получено рейсов: {flights.length}</p>
            <ul>
              {flights.map(flight => (
                <li key={flight.id}>
                  {flight.flight_number} - {flight.price} ₽
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Тест авторизации</h3>
        <p>Тестовый пользователь: ivan.petrov@mail.ru / password123</p>
        <button onClick={testLogin} className="btn mb-2">
          Тестовый вход
        </button>
        {loginResult && (
          <pre style={{ background: '#f5f5f5', padding: '1rem', borderRadius: '4px' }}>
            {JSON.stringify(loginResult, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
};

export default TestPage;