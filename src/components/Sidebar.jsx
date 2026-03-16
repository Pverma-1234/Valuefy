import React from 'react'
import { NavLink } from 'react-router-dom'

const items = [
  { to: '/', label: 'Dashboard' },
  { to: '/holdings', label: 'Holdings' },
  { to: '/history', label: 'History' },
  { to: '/edit-model', label: 'Edit Model' },
  // { to: '/client-profile', label: 'Client Profile' },
  { to: '/analytics', label: 'Analytics' },
  // { to: '/edit-holdings', label: 'Edit Holdings' }
]

export default function Sidebar(){
  return (
    <div className="sidebar glass">
      <div className="brand">Rebalancer</div>
      <div className="nav-links">
        {items.map(i => (
          <NavLink key={i.to} to={i.to} end className={({isActive})=> isActive? 'nav-link active':'nav-link'}>{i.label}</NavLink>
        ))}
      </div>
    </div>
  )
}
