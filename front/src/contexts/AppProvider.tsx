import React, { useReducer, useEffect } from 'react';
import { CartItem } from '@/types';
import { calculateDeliveryFee, initialState, appReducer } from './appContextHelpers';
import { AppContext } from './AppContextValue';

// Provider
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Persistence du panier
  useEffect(() => {
    const savedCart = localStorage.getItem('milna-cart');
    if (savedCart) {
      try {
        const cart = JSON.parse(savedCart);
        cart.items.forEach((item: CartItem) => {
          dispatch({ type: 'ADD_TO_CART', payload: item });
        });
      } catch (error) {
        console.error('Erreur lors du chargement du panier:', error);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('milna-cart', JSON.stringify(state.cart));
  }, [state.cart]);

  // L'utilisateur est maintenant géré uniquement via AuthContext
  // Les données utilisateur sont récupérées depuis l'API quand nécessaire

  // Mettre à jour les frais de livraison quand l'utilisateur change
  useEffect(() => {
    const updateDeliveryFee = async () => {
      const fee = await calculateDeliveryFee(state.user);
      dispatch({ type: 'UPDATE_DELIVERY_FEE', payload: fee });
    };

    updateDeliveryFee();
  }, [state.user]);

  // Listen for auth logout events
  useEffect(() => {
    const handleAuthLogout = () => {
      dispatch({ type: 'SET_USER', payload: null });
    };

    window.addEventListener('authLogout', handleAuthLogout);

    return () => {
      window.removeEventListener('authLogout', handleAuthLogout);
    };
  }, []);

  // Listen for authUpdate events (login / refresh / register)
  // Note: Le chargement du panier après connexion est géré dans AuthModal.tsx pour éviter les conflits
  useEffect(() => {
    const handleAuthUpdate = async (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent?.detail) {
        dispatch({ type: 'SET_USER', payload: customEvent.detail });
        // Le panier est chargé dans AuthModal.tsx après la connexion
      }
    };

    window.addEventListener('authUpdated', handleAuthUpdate);

    return () => {
      window.removeEventListener('authUpdated', handleAuthUpdate);
    };
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}