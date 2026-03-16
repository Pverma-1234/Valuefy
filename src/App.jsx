import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Holdings from './pages/Holdings'
import History from './pages/History'
import EditModel from './pages/EditModel'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import PortfolioAnalytics from './pages/PortfolioAnalytics'

export default function App(){
  return (
    <div className="app">
      <Sidebar />
      <div className="main-area">
        <Navbar />
        <div className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/holdings" element={<Holdings />} />
            <Route path="/history" element={<History />} />
            <Route path="/edit-model" element={<EditModel />} />
            <Route path="/analytics" element={<PortfolioAnalytics />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}
