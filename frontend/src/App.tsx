import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';
import { store } from './app/store';
import { AppRoutes } from './routes/AppRoutes';
import { checkAuthStatus } from './services/authService';
import { Toaster } from 'react-hot-toast';
import './app/index.css';

const AppContent: React.FC = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkAuthStatus() as any);
  }, [dispatch]);

  return <AppRoutes />;
};

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#0f172a',
              color: '#fff',
              borderRadius: '12px',
              border: '1px solid #334155',
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  );
}

export default App;
