import { useEffect, useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { useQueryClient } from '@tanstack/react-query';
import LoginPage from './pages/LoginPage';
import ProfileSetupModal from './components/ProfileSetupModal';
import UserDashboard from './pages/UserDashboard';
import SectorDiscovery from './pages/SectorDiscovery';
import LoadingScreen from './components/LoadingScreen';

type AppView = 'dashboard' | 'discovery';

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <AppContent />
      <Toaster />
    </ThemeProvider>
  );
}

function AppContent() {
  const { identity, isInitializing, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const [currentView, setCurrentView] = useState<AppView>('dashboard');

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  // Invalidate queries after successful login to trigger data fetch
  useEffect(() => {
    if (loginStatus === 'success' && identity) {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    }
  }, [loginStatus, identity, queryClient]);

  if (isInitializing || (isAuthenticated && profileLoading)) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (showProfileSetup) {
    return <ProfileSetupModal />;
  }

  if (currentView === 'discovery' && userProfile) {
    return (
      <SectorDiscovery
        userProfile={userProfile}
        onComplete={() => setCurrentView('dashboard')}
      />
    );
  }

  return (
    <UserDashboard
      userProfile={userProfile ?? undefined}
      onNavigateToDiscovery={() => setCurrentView('discovery')}
    />
  );
}

