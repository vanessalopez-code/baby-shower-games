import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { GameProvider } from './context/GameContext'
import PlayerLayout from './components/PlayerLayout'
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
import AdminBabyFoodList from './pages/AdminBabyFoodList'
import AdminBabyFood from './pages/AdminBabyFood'
import GameSelectBabyFood from './pages/GameSelectBabyFood'
import GameBabyFood from './pages/GameBabyFood'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <GameProvider>
        <Routes>
          <Route path="/" element={<PlayerLayout><Home /></PlayerLayout>} />
          <Route path="/admin" element={<PlayerLayout><Admin /></PlayerLayout>} />
          <Route path="/admin/hub" element={<PlayerLayout><AdminHub /></PlayerLayout>} />
          <Route path="/admin/price-is-right" element={<PlayerLayout><AdminPriceIsRightList /></PlayerLayout>} />
          <Route path="/admin/price-is-right/:gameId" element={<PlayerLayout><AdminPriceIsRight /></PlayerLayout>} />
          <Route path="/admin/mom-or-dad" element={<PlayerLayout><AdminMomOrDadList /></PlayerLayout>} />
          <Route path="/admin/mom-or-dad/:gameId" element={<PlayerLayout><AdminMomOrDad /></PlayerLayout>} />
          <Route path="/game/price-is-right" element={<PlayerLayout><GameSelectPriceIsRight /></PlayerLayout>} />
          <Route path="/game/price-is-right/:gameId" element={<PlayerLayout><GamePriceIsRight /></PlayerLayout>} />
          <Route path="/game/mom-or-dad" element={<PlayerLayout><GameSelectMomOrDad /></PlayerLayout>} />
          <Route path="/game/mom-or-dad/:gameId" element={<PlayerLayout><GameMomOrDad /></PlayerLayout>} />
          <Route path="/admin/baby-food" element={<PlayerLayout><AdminBabyFoodList /></PlayerLayout>} />
          <Route path="/admin/baby-food/:gameId" element={<PlayerLayout><AdminBabyFood /></PlayerLayout>} />
          <Route path="/game/baby-food" element={<PlayerLayout><GameSelectBabyFood /></PlayerLayout>} />
          <Route path="/game/baby-food/:gameId" element={<PlayerLayout><GameBabyFood /></PlayerLayout>} />
        </Routes>
      </GameProvider>
    </BrowserRouter>
  </StrictMode>
)
