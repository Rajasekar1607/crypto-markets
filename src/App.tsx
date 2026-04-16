import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import './styles/responsive.css';

import { ThemeProvider } from './context/ThemeContext';
import { WalletProvider } from './context/WalletContext';
import { AlertProvider } from './context/AlertContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { useLocalStorage } from './hooks/useLocalStorage';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import CoinDetail from './pages/CoinDetail';
import Portfolio from './pages/Portfolio';
import Analytics from './pages/Analytics';
import News from './pages/News';
import Leaderboard from './pages/Leaderboard';


const OnboardingModal = React.lazy(
  () => import('./components/OnboardingModal')
);

const AppInner: React.FC = () => {
  const [onboarded, setOnboarded] = useLocalStorage<boolean>(
    'cx5_onboarded',
    false
  );

  return (
    <>
      {!onboarded && (
        <Suspense fallback={null}>
          <OnboardingModal onDone={() => setOnboarded(true)} />
        </Suspense>
      )}

      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coin/:id" element={<CoinDetail />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/analytics" element={<Analytics />} /> 
        <Route path="/news" element={<News />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
      </Routes>
    </>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <WalletProvider>
          <AlertProvider>
            <BrowserRouter>
              <AppInner />
            </BrowserRouter>
          </AlertProvider>
        </WalletProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
};

export default App;