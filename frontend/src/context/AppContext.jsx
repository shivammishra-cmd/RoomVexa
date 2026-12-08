import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('roomvexa_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [favourites, setFavourites] = useState(() => {
    const saved = localStorage.getItem('roomvexa_favs');
    return saved ? JSON.parse(saved) : [];
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('roomvexa_favs', JSON.stringify(favourites));
  }, [favourites]);

  // Verify token with backend on reload
  useEffect(() => {
    const token = localStorage.getItem('roomvexa_token');
    if (token && !user) {
      api.get('/auth/me')
        .then((res) => {
          const u = { ...res.data, name: res.data.full_name };
          setUser(u);
          localStorage.setItem('roomvexa_user', JSON.stringify(u));
        })
        .catch(() => {
          localStorage.removeItem('roomvexa_token');
          localStorage.removeItem('roomvexa_user');
        });
    }
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const toggleFavourite = (propertyId) => {
    setFavourites((prev) => {
      const exists = prev.includes(propertyId);
      const updated = exists
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId];
      showToast(
        exists ? 'Removed from saved rooms' : 'Saved to your favourites!',
        exists ? 'info' : 'success'
      );
      return updated;
    });
  };

  const loginSuccess = (token, apiUser) => {
    const formattedUser = {
      ...apiUser,
      name: apiUser.full_name,
    };
    localStorage.setItem('roomvexa_token', token);
    localStorage.setItem('roomvexa_user', JSON.stringify(formattedUser));
    setUser(formattedUser);
    showToast(`Welcome, ${formattedUser.name}!`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('roomvexa_user');
    localStorage.removeItem('roomvexa_token');
    showToast('Logged out successfully', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loginSuccess,
        logout,
        favourites,
        toggleFavourite,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`px-5 py-3 rounded-xl shadow-xl font-medium text-sm text-white flex items-center gap-2 ${
              toast.type === 'error'
                ? 'bg-rose-600'
                : toast.type === 'info'
                ? 'bg-slate-800'
                : 'bg-emerald-600'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);