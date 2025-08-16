import { useAuthenticationStatus } from '@nhost/react';
import { AuthForm } from './components/AuthForm';
import { ChatInterface } from './components/ChatInterface';

function App() {
  const { isAuthenticated, isLoading } = useAuthenticationStatus();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthForm />;
  }

  return <ChatInterface />;
}

export default App;