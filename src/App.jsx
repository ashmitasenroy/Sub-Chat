import { useAuthenticationStatus } from '@nhost/react';
import Auth from './components/Auth';
import Chat from './components/Chat';
import { Toaster } from 'react-hot-toast';
function App() {
  const { isAuthenticated, isLoading } = useAuthenticationStatus();

  if (isLoading) {
    return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading...</div>;
  }

  return (
    <>
      <Toaster />
      {!isAuthenticated ? <Auth /> : <Chat />}
    </>
  );
}

export default App;