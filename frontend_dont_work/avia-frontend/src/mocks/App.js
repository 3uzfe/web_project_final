import React from 'react';

// Создаем реальный контекст для мока
export const AuthContext = React.createContext();
йq
export const useAuth = jest.fn(() => ({
  isAuthenticated: false,
  user: null,
  login: jest.fn(),
  logout: jest.fn(),
}));

// Default export для основного App компонента
const App = () => <div>Mock App</div>;
export default App;