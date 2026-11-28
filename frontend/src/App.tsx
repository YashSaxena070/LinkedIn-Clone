import { QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { Toaster } from 'sonner';
import { queryClient } from '@/lib/queryClient';
import { AppRouter } from '@/routes/AppRouter';
import { store } from '@/store';

export function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppRouter />
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{
            duration: 3500,
          }}
        />
      </QueryClientProvider>
    </Provider>
  );
}

export default App;

