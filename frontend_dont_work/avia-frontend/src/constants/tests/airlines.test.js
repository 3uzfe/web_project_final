import { AIRLINES, POPULAR_ROUTES } from '../airlines';

describe('Constants: airlines', () => {
  describe('AIRLINES', () => {
    test('содержит данные авиакомпаний', () => {
      expect(AIRLINES).toBeDefined();
      expect(typeof AIRLINES).toBe('object');
      expect(Object.keys(AIRLINES).length).toBeGreaterThan(0);
    });

    test('содержит правильные данные для Аэрофлота', () => {
      expect(AIRLINES[1]).toEqual({
        name: 'Аэрофлот',
        code: 'SU',
        color: '#0056b3'
      });
    });

    test('содержит правильные данные для S7 Airlines', () => {
      expect(AIRLINES[2]).toEqual({
        name: 'S7 Airlines',
        code: 'S7',
        color: '#009933'
      });
    });

    test('содержит правильные данные для Turkish Airlines', () => {
      expect(AIRLINES[4]).toEqual({
        name: 'Turkish Airlines',
        code: 'TK',
        color: '#c00'
      });
    });

    test('содержит данные для всех основных авиакомпаний', () => {
      const expectedAirlines = [
        'Аэрофлот',
        'S7 Airlines', 
        'Уральские авиалинии',
        'Turkish Airlines',
        'Emirates',
        'Air France',
        'Россия',
        'Победа',
        'Nordwind Airlines',
        'Азимут'
      ];

      Object.values(AIRLINES).forEach(airline => {
        expect(expectedAirlines).toContain(airline.name);
      });
    });
  });

  describe('POPULAR_ROUTES', () => {
    test('содержит популярные маршруты', () => {
      expect(POPULAR_ROUTES).toBeDefined();
      expect(Array.isArray(POPULAR_ROUTES)).toBe(true);
      expect(POPULAR_ROUTES.length).toBeGreaterThan(0);
    });

    test('содержит маршрут Москва → Сочи', () => {
      const moscowSochi = POPULAR_ROUTES.find(
        route => route.from === 'Москва' && route.to === 'Сочи'
      );
      expect(moscowSochi).toBeDefined();
      expect(moscowSochi.airlineId).toBe(1); // Аэрофлот
    });

    test('содержит маршрут Москва → Санкт-Петербург', () => {
      const moscowSpb = POPULAR_ROUTES.find(
        route => route.from === 'Москва' && route.to === 'Санкт-Петербург'
      );
      expect(moscowSpb).toBeDefined();
      expect(moscowSpb.airlineId).toBe(1); // Аэрофлот
    });

    test('содержит маршрут Москва → Стамбул', () => {
      const moscowIstanbul = POPULAR_ROUTES.find(
        route => route.from === 'Москва' && route.to === 'Стамбул'
      );
      expect(moscowIstanbul).toBeDefined();
      expect(moscowIstanbul.airlineId).toBe(4); // Turkish Airlines
    });

    test('содержит маршрут Санкт-Петербург → Сочи', () => {
      const spbSochi = POPULAR_ROUTES.find(
        route => route.from === 'Санкт-Петербург' && route.to === 'Сочи'
      );
      expect(spbSochi).toBeDefined();
      expect(spbSochi.airlineId).toBe(7); // Россия
    });

    test('содержит маршрут Москва → Дубай', () => {
      const moscowDubai = POPULAR_ROUTES.find(
        route => route.from === 'Москва' && route.to === 'Дубай'
      );
      expect(moscowDubai).toBeDefined();
      expect(moscowDubai.airlineId).toBe(5); // Emirates
    });

    test('все маршруты имеют правильную структуру', () => {
      POPULAR_ROUTES.forEach(route => {
        expect(route).toHaveProperty('from');
        expect(route).toHaveProperty('to');
        expect(route).toHaveProperty('airlineId');
        expect(typeof route.from).toBe('string');
        expect(typeof route.to).toBe('string');
        expect(typeof route.airlineId).toBe('number');
        expect(route.from.length).toBeGreaterThan(0);
        expect(route.to.length).toBeGreaterThan(0);
        expect(route.airlineId).toBeGreaterThan(0);
      });
    });

    test('маршруты ссылаются на существующие авиакомпании', () => {
      POPULAR_ROUTES.forEach(route => {
        expect(AIRLINES[route.airlineId]).toBeDefined();
      });
    });
  });

  describe('Совместимость с getAirlineName', () => {
    test('ID авиакомпаний совпадают с утилитой getAirlineName', () => {
      // Проверяем, что ID из AIRLINES совпадают с теми,
      // которые ожидает функция getAirlineName из utils/format.js
      const testCases = [
        { id: 1, expectedName: 'Аэрофлот' },
        { id: 2, expectedName: 'S7 Airlines' },
        { id: 3, expectedName: 'Уральские авиалинии' },
        { id: 4, expectedName: 'Turkish Airlines' },
        { id: 5, expectedName: 'Emirates' },
        { id: 6, expectedName: 'Air France' },
        { id: 7, expectedName: 'Россия' },
        { id: 8, expectedName: 'Победа' },
      ];

      testCases.forEach(({ id, expectedName }) => {
        expect(AIRLINES[id].name).toBe(expectedName);
      });
    });
  });
});