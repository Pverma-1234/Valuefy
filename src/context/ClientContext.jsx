import React, { createContext, useContext, useState, useEffect } from 'react';

const ClientContext = createContext();

export function ClientProvider({ children }) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Initialize from localStorage if available, otherwise default to C001
  const [selectedClient, setSelectedClient] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('selectedClient');
      if (saved) return saved;
    }
    return 'C001';
  });

  // Whenever the selectedClient changes, save it to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedClient', selectedClient);
    }
  }, [selectedClient]);

  return (
    <ClientContext.Provider value={{ selectedClient, setSelectedClient, searchQuery, setSearchQuery }}>
      {children}
    </ClientContext.Provider>
  );
}

export function useClient() {
  return useContext(ClientContext);
}
