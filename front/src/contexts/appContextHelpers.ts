import { CartItem, User, AuthUser, Toast } from '@/types';
import { deliveryZoneService } from '@/services/deliveryZone';

// Types pour le context
export interface AppState {
  cart: {
    items: CartItem[];
    total: number;
    itemCount: number;
    deliveryFee: number;
    totalWithDelivery: number;
  };
  user: AuthUser | null;
  toasts: Toast[];
  isStoreOpen: boolean;
}

export type AppAction =
  | { type: 'ADD_TO_CART'; payload: CartItem }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'CLEAR_CART_LOCAL' }
  | { type: 'SET_USER'; payload: AuthUser | null }
  | { type: 'UPDATE_USER'; payload: Partial<AuthUser> }
  | { type: 'UPDATE_DELIVERY_FEE'; payload: number }
  | { type: 'ADD_TOAST'; payload: Toast }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'SET_STORE_STATUS'; payload: boolean };

// Fonction helper pour calculer les frais de livraison
export const calculateDeliveryFee = async (user: AuthUser | null): Promise<number> => {
  if (!user || !user.zoneLivraison) return 0;

  try {
    // Since zoneLivraison is the name, we need to get all zones and find by name
    const zones = await deliveryZoneService.getAllActive();
    const zone = zones.find(z => z.name === user.zoneLivraison);
    return zone ? zone.deliveryFee : 0;
  } catch (error) {
    console.error('Erreur lors du calcul des frais de livraison:', error);
    return 0;
  }
};

// Fonction helper pour calculer les totaux du panier
export const calculateCartTotals = (items: CartItem[], deliveryFee: number = 0) => {
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalWithDelivery = total + deliveryFee;

  return { total, itemCount, deliveryFee, totalWithDelivery };
};

// État initial
export const initialState: AppState = {
  cart: {
    items: [],
    total: 0,
    itemCount: 0,
    deliveryFee: 0,
    totalWithDelivery: 0
  },
  user: null,
  toasts: [],
  isStoreOpen: true
};

// Variable pour éviter les appels API simultanés
let isPersisting = false;

// Fonction helper pour persister une action spécifique du panier en backend
const persistCartActionToBackend = async (
  action: 'add' | 'update' | 'remove' | 'clear',
  item?: CartItem,
  user?: AuthUser | null
) => {
  // Importer api pour vérifier le token
  const { api } = await import('@/services/api');
  if (!user || isPersisting || !api.hasToken()) return; // Ne persiste que si utilisateur connecté, token disponible et éviter les appels simultanés

  isPersisting = true;

  try {
    // Attendre un court instant pour éviter les appels trop fréquents
    await new Promise(resolve => setTimeout(resolve, 300));

    // Vérifier à nouveau que l'utilisateur est toujours connecté
    if (!user) {
      console.warn('Utilisateur déconnecté pendant la persistance, annulation');
      return;
    }

    const { cartService } = await import('@/services/cart');

    switch (action) {
      case 'add':
        if (item) {
          console.log(`Persistance: ajout de ${item.quantity} x ${item.id.split('-')[0]}`);
          await cartService.addToCart({
            productId: item.id.split('-')[0],
            quantity: item.quantity
          });
        }
        break;
      case 'update':
        if (item) {
          console.log(`Persistance: mise à jour de ${item.id.split('-')[0]} à ${item.quantity}`);
          await cartService.updateCartItem({
            productId: item.id.split('-')[0],
            quantity: item.quantity
          });
        }
        break;
      case 'remove':
        if (item) {
          console.log(`Persistance: suppression de ${item.id.split('-')[0]}`);
          await cartService.removeFromCart(item.id.split('-')[0]);
        }
        break;
      case 'clear':
        console.log('Persistance: vidage du panier');
        await cartService.clearCart();
        break;
    }
  } catch (error) {
    console.error('Erreur lors de la persistance du panier:', error);
    // En cas d'erreur d'authentification, ne pas bloquer l'UX
    if (error.message?.includes('Token') || error.message?.includes('authentification') || error.message?.includes('manquant')) {
      console.warn('Erreur d\'authentification lors de la persistance du panier, opération ignorée');
    }
  } finally {
    isPersisting = false;
  }
};

// Reducer
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingItem = state.cart.items.find(item => item.id === action.payload.id);
      let newItems;

      if (existingItem) {
        newItems = state.cart.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        );
      } else {
        newItems = [...state.cart.items, action.payload];
      }

      const totals = calculateCartTotals(newItems, state.cart.deliveryFee);

      const newState = {
        ...state,
        cart: { items: newItems, ...totals }
      };

      // Persister en backend si utilisateur connecté
      if (state.user) {
        persistCartActionToBackend('add', action.payload, state.user);
      }

      return newState;
    }

    case 'REMOVE_FROM_CART': {
      const itemToRemove = state.cart.items.find(item => item.id === action.payload);
      const newItems = state.cart.items.filter(item => item.id !== action.payload);
      const totals = calculateCartTotals(newItems, state.cart.deliveryFee);

      const newState = {
        ...state,
        cart: { items: newItems, ...totals }
      };

      // Persister en backend si utilisateur connecté
      if (state.user && itemToRemove) {
        persistCartActionToBackend('remove', itemToRemove, state.user);
      }

      return newState;
    }

    case 'UPDATE_CART_QUANTITY': {
      const newItems = state.cart.items.map(item =>
        item.id === action.payload.id
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter(item => item.quantity > 0);

      const totals = calculateCartTotals(newItems, state.cart.deliveryFee);

      const updatedItem = newItems.find(item => item.id === action.payload.id) ||
                          state.cart.items.find(item => item.id === action.payload.id);

      const newState = {
        ...state,
        cart: { items: newItems, ...totals }
      };

      // Persister en backend si utilisateur connecté
      if (state.user && updatedItem) {
        persistCartActionToBackend('update', { ...updatedItem, quantity: action.payload.quantity }, state.user);
      }

      return newState;
    }

    case 'CLEAR_CART': {
      const newState = {
        ...state,
        cart: { items: [], total: 0, itemCount: 0, deliveryFee: 0, totalWithDelivery: 0 }
      };

      // Persister en backend si utilisateur connecté
      if (state.user) {
        persistCartActionToBackend('clear', undefined, state.user);
      }

      return newState;
    }

    case 'CLEAR_CART_LOCAL': {
      return {
        ...state,
        cart: { items: [], total: 0, itemCount: 0, deliveryFee: 0, totalWithDelivery: 0 }
      };
    }

    case 'SET_USER':
      return { ...state, user: action.payload };

    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null
      };

    case 'UPDATE_DELIVERY_FEE': {
      const totals = calculateCartTotals(state.cart.items, action.payload);
      return {
        ...state,
        cart: { ...state.cart, ...totals }
      };
    }

    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [...state.toasts, action.payload]
      };

    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter(toast => toast.id !== action.payload)
      };

    case 'SET_STORE_STATUS':
      return { ...state, isStoreOpen: action.payload };

    default:
      return state;
  }
}