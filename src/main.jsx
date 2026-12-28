import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { GameProvider } from './context/GameContext'
import Home from './pages/Home'
import Admin from './pages/Admin'
import AdminHub from './pages/AdminHub'
import AdminPriceIsRightList from './pages/AdminPriceIsRightList'
import AdminPriceIsRight from './pages/AdminPriceIsRight'
import AdminMomOrDadList from './pages/AdminMomOrDadList'
import AdminMomOrDad from './pages/AdminMomOrDad'
import GameSelectPriceIsRight from './pages/GameSelectPriceIsRight'
import GamePriceIsRight from './pages/GamePriceIsRight'
import GameSelectMomOrDad from './pages/GameSelectMomOrDad'
import GameMomOrDad from './pages/GameMomOrDad'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <GameProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/hub" element={<AdminHub />} />
          <Route path="/admin/price-is-right" element={<AdminPriceIsRightList />} />
          <Route path="/admin/price-is-right/:gameId" element={<AdminPriceIsRight />} />
          <Route path="/admin/mom-or-dad" element={<AdminMomOrDadList />} />
          <Route path="/admin/mom-or-dad/:gameId" element={<AdminMomOrDad />} />
          <Route path="/game/price-is-right" element={<GameSelectPriceIsRight />} />
          <Route path="/game/price-is-right/:gameId" element={<GamePriceIsRight />} />
          <Route path="/game/mom-or-dad" element={<GameSelectMomOrDad />} />
          <Route path="/game/mom-or-dad/:gameId" element={<GameMomOrDad />} />
        </Routes>
      </GameProvider>
    </BrowserRouter>
  </StrictMode>
)
