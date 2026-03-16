import React from 'react'

export default function GlassCard({ title, children, className = '' }){
  return (
    <div className={`glass-card ${className}`}>
      {title && <h3>{title}</h3>}
      {children}
    </div>
  )
}
