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
  useEffect(() => {
    const handleAuthUpdate = async (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent?.detail) {
        dispatch({ type: 'SET_USER', payload: customEvent.detail });

        // Charger le panier depuis le backend pour les utilisateurs connectés
        try {
          const { cartService } = await import('@/services/cart');
          const backendCart = await cartService.getCart();

          if (backendCart && backendCart.items.length > 0) {
            // Convertir le panier backend au format frontend
            const frontendCartItems = backendCart.items.map(item => ({
              id: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              image: item.image,
              description: item.description
            }));

            // Calculer les totaux
            const { calculateCartTotals } = await import('./appContextHelpers');
            const deliveryFee = await calculateDeliveryFee(customEvent.detail);
            const totals = calculateCartTotals(frontendCartItems, deliveryFee);

            // Vider le panier actuel et charger depuis le backend
            dispatch({ type: 'CLEAR_CART' });
            frontendCartItems.forEach(item => {
              dispatch({ type: 'ADD_TO_CART', payload: item });
            });
            dispatch({ type: 'UPDATE_DELIVERY_FEE', payload: deliveryFee });
          }
        } catch (error) {
          console.error('Erreur lors du chargement du panier backend:', error);
        }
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