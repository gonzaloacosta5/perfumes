import React from 'react';
import Dashboard from './pages/Dashboard';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <main>
        <Dashboard />
      </main>
    </AuthProvider>
  )
}

export default App
