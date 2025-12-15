// src/setupTests.js
import '@testing-library/jest-dom';

// Моки для тестов
global.matchMedia = global.matchMedia || function() {
  return {
    matches: false,
    addListener: jest.fn(),
    removeListener: jest.fn(),
  };
};