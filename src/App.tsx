import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom';

import './index.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import CoinDetail from './pages/CoinDetail';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/coin/:id"
          element={<CoinDetail />}
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;