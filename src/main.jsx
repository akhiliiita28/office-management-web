import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { store } from './app/store';
import { queryClient } from './app/queryClient';
import { AppRouter } from './router';
import './index.css'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <AppRouter />
      <Toaster position="top-right" />
    </QueryClientProvider>
  </Provider>
)
