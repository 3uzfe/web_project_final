import {
  formatDate,
  formatShortDate,
  formatTime,
  formatDateTime,
  formatPrice,
  formatDuration,
  getAirlineName,
  getStatusInfo
} from '../format';

describe('Format Utilities', () => {
  describe('formatDate', () => {
    test('форматирует дату в русском формате', () => {
      const result = formatDate('2024-12-20T08:00:00');
      expect(result).toBe('20 декабря 2024');
    });

    test('возвращает пустую строку для null/undefined', () => {
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
      expect(formatDate('')).toBe('');
    });
  });

  describe('formatShortDate', () => {
    test('форматирует короткую дату', () => {
      const result = formatShortDate('2024-12-20T08:00:00');
      expect(result).toBe('20 декабря');
    });
  });

  describe('formatTime', () => {
    test('форматирует время', () => {
      const result = formatTime('2024-12-20T08:30:00');
      expect(result).toBe('08:30');
    });

    test('форматирует время после полудня', () => {
      const result = formatTime('2024-12-20T14:45:00');
      expect(result).toBe('14:45');
    });
  });

  describe('formatDateTime', () => {
    test('форматирует дату и время', () => {
      const result = formatDateTime('2024-12-20T14:45:00');
      expect(result).toContain('20 декабря 2024');
      expect(result).toContain('14:45');
    });
  });

  describe('formatPrice', () => {
    test('форматирует цену с разделителями', () => {
      expect(formatPrice(4500)).toBe('4 500');
      expect(formatPrice(1000000)).toBe('1 000 000');
      expect(formatPrice(1234.56)).toBe('1 235'); // округление
    });

    test('обрабатывает нулевые значения', () => {
      expect(formatPrice(0)).toBe('0');
      expect(formatPrice(null)).toBe('');
      expect(formatPrice(undefined)).toBe('');
    });
  });

  describe('formatDuration', () => {
    test('форматирует длительность в часах и минутах', () => {
      expect(formatDuration(90)).toBe('1ч 30м');
      expect(formatDuration(165)).toBe('2ч 45м');
      expect(formatDuration(45)).toBe('0ч 45м');
    });
  });

  describe('getAirlineName', () => {
    test('возвращает название авиакомпании по ID', () => {
      expect(getAirlineName(1)).toBe('Аэрофлот');
      expect(getAirlineName(2)).toBe('S7 Airlines');
      expect(getAirlineName(8)).toBe('Победа');
    });

    test('возвращает "Авиакомпания" для неизвестного ID', () => {
      expect(getAirlineName(999)).toBe('Авиакомпания');
      expect(getAirlineName(null)).toBe('Авиакомпания');
      expect(getAirlineName(undefined)).toBe('Авиакомпания');
    });
  });

  describe('getStatusInfo', () => {
    test('возвращает информацию о статусе "confirmed"', () => {
      const result = getStatusInfo('confirmed');
      expect(result.text).toBe('Подтверждено');
      expect(result.color).toBe('#065f46');
      expect(result.bg).toBe('#d1fae5');
    });

    test('возвращает информацию о статусе "pending"', () => {
      const result = getStatusInfo('pending');
      expect(result.text).toBe('Ожидание');
      expect(result.color).toBe('#92400e');
      expect(result.bg).toBe('#fef3c7');
    });

    test('возвращает информацию о статусе "cancelled"', () => {
      const result = getStatusInfo('cancelled');
      expect(result.text).toBe('Отменено');
      expect(result.color).toBe('#991b1b');
      expect(result.bg).toBe('#fee2e2');
    });

    test('возвращает дефолтную информацию для неизвестного статуса', () => {
      const result = getStatusInfo('unknown');
      expect(result.text).toBe('unknown');
      expect(result.color).toBe('#374151');
      expect(result.bg).toBe('#e5e7eb');
    });
  });
});