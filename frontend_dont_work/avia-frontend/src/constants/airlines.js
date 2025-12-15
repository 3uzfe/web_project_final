// src/constants/airlines.js
/**
 * Константы авиакомпаний
 * Централизованное хранение данных для единообразия
 */

export const AIRLINES = {
  1: { name: 'Аэрофлот', code: 'SU', color: '#0056b3' },
  2: { name: 'S7 Airlines', code: 'S7', color: '#009933' },
  3: { name: 'Уральские авиалинии', code: 'U6', color: '#ff6600' },
  4: { name: 'Turkish Airlines', code: 'TK', color: '#c00' },
  5: { name: 'Emirates', code: 'EK', color: '#d71921' },
  6: { name: 'Air France', code: 'AF', color: '#002157' },
  7: { name: 'Россия', code: 'FV', color: '#005bbb' },
  8: { name: 'Победа', code: 'DP', color: '#ff0000' },
  9: { name: 'Nordwind Airlines', code: 'N4', color: '#0d5baf' },
  10: { name: 'Азимут', code: 'A4', color: '#00a0e3' }
};

export const POPULAR_ROUTES = [
  { from: 'Москва', to: 'Сочи', airlineId: 1 },
  { from: 'Москва', to: 'Санкт-Петербург', airlineId: 1 },
  { from: 'Москва', to: 'Стамбул', airlineId: 4 },
  { from: 'Санкт-Петербург', to: 'Сочи', airlineId: 7 },
  { from: 'Москва', to: 'Дубай', airlineId: 5 }
];