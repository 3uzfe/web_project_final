// src/utils/format.js
/**
 * Утилиты для форматирования данных
 * Используются во многих компонентах
 */

// Форматирование даты и времени
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', { 
    day: 'numeric', 
    month: 'long',
    year: 'numeric'
  });
};

export const formatShortDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', { 
    day: 'numeric', 
    month: 'long' 
  });
};

export const formatTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString('ru-RU', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('ru-RU', { 
    day: 'numeric', 
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Форматирование цены
export const formatPrice = (price) => {
  if (!price && price !== 0) return '';
  return new Intl.NumberFormat('ru-RU').format(price);
};

// Форматирование длительности
export const formatDuration = (minutes) => {
  if (!minutes) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}ч ${mins}м`;
};

// Получение названия авиакомпании по ID
export const getAirlineName = (airlineId) => {
  const airlines = {
    1: 'Аэрофлот',
    2: 'S7 Airlines', 
    3: 'Уральские авиалинии',
    4: 'Turkish Airlines',
    5: 'Emirates',
    6: 'Air France',
    7: 'Россия',
    8: 'Победа',
    9: 'Nordwind Airlines',
    10: 'Азимут'
  };
  return airlines[airlineId] || 'Авиакомпания';
};

// Получение информации о статусе бронирования
export const getStatusInfo = (status) => {
  const statuses = {
    'confirmed': { text: 'Подтверждено', color: '#065f46', bg: '#d1fae5' },
    'pending': { text: 'Ожидание', color: '#92400e', bg: '#fef3c7' },
    'cancelled': { text: 'Отменено', color: '#991b1b', bg: '#fee2e2' },
    'completed': { text: 'Выполнено', color: '#1e40af', bg: '#dbeafe' }
  };
  return statuses[status] || { text: status, color: '#374151', bg: '#e5e7eb' };
};