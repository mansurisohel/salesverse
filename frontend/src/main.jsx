import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import store from './store';
import AppRouter from './app/router';
import { fetchCurrentUser, finishInitializing } from './features/auth/authSlice';
import { ThemeProvider } from './context/ThemeContext';
import './styles/globals.css';

// Boot: restore session
const token = localStorage.getItem('accessToken');
if (token) {
  store.dispatch(fetchCurrentUser());
} else {
  store.dispatch(finishInitializing());
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <AppRouter />
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 3500,
            style: {
              background: '#fff', color: '#0F172A',
              border: '1px solid #E2E8F0', borderRadius: '10px',
              fontSize: '14px', fontFamily: 'DM Sans, sans-serif',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)', padding: '10px 14px',
            },
            success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
          }}
        />
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);
