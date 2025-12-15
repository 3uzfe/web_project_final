// src/pages/AuthPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { login, register } from '../api';

/**
 * Страница авторизации и регистрации пользователей
 * Переключается между режимами входа и регистрации
 */
const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();

  // Обработчик изменения полей формы
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Обработчик отправки формы
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Режим ВХОДА
        const response = await login(formData.email, formData.password);
        
        // Сохраняем пользователя в контекст
        const userData = {
          id: response.user?.id || Date.now(),
          email: formData.email,
          firstName: response.user?.firstName || 'Пользователь',
          lastName: response.user?.lastName || ''
        };
        
        authLogin(userData);
        navigate('/profile');
        
      } else {
        // Режим РЕГИСТРАЦИИ
        const userData = {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone || ''
        };
        
        // 1. Регистрация нового пользователя
        const registrationResult = await register(userData);
        console.log('Регистрация успешна:', registrationResult);
        
        // 2. Автоматический вход после регистрации
        try {
          const loginResponse = await login(formData.email, formData.password);
          
          const loggedInUser = {
            id: registrationResult.id || loginResponse.user?.id || Date.now(),
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone || ''
          };
          
          authLogin(loggedInUser);
          
          // Успешная регистрация - показываем сообщение и перенаправляем
          setTimeout(() => {
            navigate('/profile', { 
              state: { 
                registrationSuccess: true,
                welcomeMessage: `Добро пожаловать, ${formData.firstName}!`
              }
            });
          }, 1500);
          
        } catch (loginError) {
          // Если вход после регистрации не удался, все равно логиним пользователя локально
          console.log('Автоматический вход не удался, но регистрация успешна');
          const loggedInUser = {
            id: registrationResult.id || Date.now(),
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone || ''
          };
          
          authLogin(loggedInUser);
          navigate('/profile');
        }
      }
    } catch (error) {
      console.error('Ошибка процесса авторизации:', error);
      setError(
        error.response?.data?.message || 
        'Произошла ошибка. Проверьте введенные данные и попробуйте снова.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Сброс формы при переключении режима
  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phone: ''
    });
    setError('');
  };

  // Переключение между вкладками входа/регистрации
  const switchTab = (tab) => {
    setIsLogin(tab);
    resetForm();
  };

  return (
    <div className="auth-page">
      <div className="auth-container card">
        {/* Переключатель вкладок */}
        <div className="auth-tabs">
          <button
            type="button"
            onClick={() => switchTab(true)}
            className={`tab-btn ${isLogin ? 'active' : ''}`}
            aria-label="Переключиться на вкладку входа"
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => switchTab(false)}
            className={`tab-btn ${!isLogin ? 'active' : ''}`}
            aria-label="Переключиться на вкладку регистрации"
          >
            Регистрация
          </button>
        </div>

        {/* Заголовок формы */}
        <h2 className="auth-title">
          {isLogin ? 'Вход в личный кабинет' : 'Регистрация нового пользователя'}
        </h2>

        {/* Сообщения об ошибках */}
        {error && (
          <div className="message message-error">
            {error}
          </div>
        )}

        {/* Форма авторизации/регистрации */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email адрес:*</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ваш@email.com"
              required
              aria-label="Email адрес"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Пароль:*</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              minLength="6"
              aria-label="Пароль"
              disabled={loading}
            />
            {!isLogin && (
              <small className="form-hint">Минимум 6 символов</small>
            )}
          </div>

          {/* Дополнительные поля для регистрации */}
          {!isLogin && (
            <div className="registration-fields">
              <div className="form-group">
                <label htmlFor="firstName">Имя:*</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Иван"
                  required
                  aria-label="Имя"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="lastName">Фамилия:*</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Иванов"
                  required
                  aria-label="Фамилия"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Телефон (необязательно):</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+7 (999) 123-45-67"
                  aria-label="Телефон"
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Кнопка отправки */}
          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={loading}
            aria-label={isLogin ? 'Войти в систему' : 'Зарегистрироваться'}
          >
            {loading ? (
              <>
                <span className="spinner-small"></span> Загрузка...
              </>
            ) : isLogin ? 'Войти в систему' : 'Зарегистрироваться'}
          </button>
        </form>

        {/* Ссылка для переключения режима */}
        <div className="auth-switch">
          <p>
            {isLogin 
              ? 'Нет аккаунта?' 
              : 'Уже есть аккаунт?'}
          </p>
          <button
            type="button"
            onClick={() => switchTab(!isLogin)}
            className="switch-btn"
            disabled={loading}
            aria-label={isLogin ? 'Перейти к регистрации' : 'Перейти ко входу'}
          >
            {isLogin 
              ? 'Создать новый аккаунт' 
              : 'Войти в существующий аккаунт'}
          </button>
        </div>

        {/* Информация для тестирования */}
        {process.env.NODE_ENV === 'development' && isLogin && (
          <div className="test-credentials">
            <p className="test-title">Тестовые данные для входа:</p>
            <p className="test-data">Email: <code>ivan.petrov@mail.ru</code></p>
            <p className="test-data">Пароль: <code>password123</code></p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthPage;