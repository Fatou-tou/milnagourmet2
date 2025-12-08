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

    // Ne pas persister les créations personnalisées (elles sont gérées directement via l'API backend dans CustomCreation.tsx)
    if (item && item.id.includes('creation')) {
      // Les créations personnalisées sont persistées via l'API backend
      // (ex: CustomCreation.tsx appelle cartService.addCustomCreation).
      // On évite de provoquer une double persistance côté frontend.
      // Pour réduire le bruit en console, n'afficher ce message qu'en développement.
      // in Vite: import.meta.env.DEV (non défini dans Node) — on vérifie donc la présence.
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (typeof import.meta !== 'undefined' && (import.meta as any).env?.DEV) {
          console.debug(`Persistance ignorée pour la création personnalisée: ${item.id} (gérée via API backend)`);
        }
      } catch (e) {
        // En cas d'environnement sans import.meta (sécurité), on n'écrit rien.
      }
      return;
    }

    const { cartService } = await import('@/services/cart');

    // Fonction helper pour extraire l'ID réel
    const extractProductId = (itemId: string) => {
      if (itemId.startsWith('creation-')) {
        // Pour les créations: "creation-123" -> "123"
        return itemId.substring(9);
      } else {
        // Pour les produits réguliers: "1-1234567890" -> "1"
        return itemId.split('-')[0];
      }
    };

    switch (action) {
      case 'add':
        if (item) {
          const productId = extractProductId(item.id);
          console.log(`Persistance: ajout de ${item.quantity} x ${productId}`);
          // La quantité est la quantité ajoutée, ce qui est correct pour le backend
          await cartService.addToCart({
            productId: productId,
            quantity: item.quantity
          });
        }
        break;
      case 'update':
        if (item) {
          const productId = extractProductId(item.id);
          console.log(`Persistance: mise à jour de ${productId} à ${item.quantity}`);
          // La quantité est la nouvelle quantité totale, ce qui est correct pour le backend
          await cartService.updateCartItem({
            productId: productId,
            quantity: item.quantity
          });
        }
        break;
      case 'remove':
        if (item) {
          const productId = extractProductId(item.id);
          console.log(`Persistance: suppression de ${productId}`);
          await cartService.removeFromCart(productId);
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
        // L'action ADD_TO_CART est déjà gérée par le backend en ajoutant la quantité.
// Nous devons nous assurer que nous persistons la quantité *ajoutée* et non la quantité totale si l'article existe déjà.
// Cependant, le payload contient déjà la quantité ajoutée.
// Le problème est que le payload peut contenir un ID de produit avec des options (ex: 1-grand-fraise)
// Le backend attend l'ID du produit (ex: 1) et la quantité ajoutée.
// Le backend gère l'incrémentation si l'article existe.
// Le problème est que si l'article existe, le payload est l'article initial (quantité 1), mais l'action est déclenchée pour une quantité totale.
// La logique actuelle semble correcte pour l'ajout initial.
// Le problème se situe dans la façon dont le `persistCartActionToBackend` est appelé.
// Si l'article existe, nous devons persister la *différence* de quantité.
// Cependant, l'action `ADD_TO_CART` est censée ajouter une nouvelle quantité.
// La logique actuelle (ligne 163) est correcte si l'utilisateur clique sur "Ajouter au panier" pour ajouter 1 ou N unités.
// Le problème est que si l'article existe, le `action.payload` contient la quantité *ajoutée* (ex: 1), mais le backend est appelé avec cette quantité.
// Le backend va ajouter cette quantité à l'existant. C'est la bonne logique pour 'ADD_TO_CART'.
// Le problème est probablement que le `ADD_TO_CART` est utilisé pour des mises à jour de quantité.

// Laissons la logique ADD_TO_CART telle quelle, car elle est censée ajouter une nouvelle quantité.
// Le problème est que le `persistCartActionToBackend` est appelé avec `action.payload` qui est l'article complet, mais nous n'avons besoin que de l'ID et de la quantité.
// De plus, si l'article existe, la quantité dans `action.payload` est la quantité *ajoutée*, ce qui est correct pour le backend.
// Laissons cette partie pour l'instant. Le problème est probablement ailleurs.

// Correction: Le `persistCartActionToBackend` pour 'add' doit utiliser la quantité du payload, qui est la quantité ajoutée.
// Le problème est que si l'article existe, nous ne voulons pas appeler 'add' mais 'update' avec la nouvelle quantité totale.
// Non, le backend `addToCart` gère l'incrémentation. Donc, l'appel 'add' avec la quantité ajoutée est correct.
// Le seul problème est que si l'article existe, le `action.payload` n'est pas l'article mis à jour, mais l'article initial.
// L'action `ADD_TO_CART` est déclenchée avec l'article et la quantité à ajouter.
// Si l'article existe, le reducer met à jour la quantité locale.
// Le `persistCartActionToBackend` est appelé avec l'article initial.
// Si l'article existe, nous devons appeler 'update' avec la nouvelle quantité totale.

// Correction de la logique de persistance pour 'ADD_TO_CART'
if (existingItem) {
    // Si l'article existe, nous devons mettre à jour la quantité totale en backend.
    // La nouvelle quantité totale est calculée dans le reducer.
    const updatedItem = newItems.find(item => item.id === action.payload.id);
    if (updatedItem) {
        persistCartActionToBackend('update', updatedItem, state.user);
    }
} else {
    // Si c'est un nouvel article, nous l'ajoutons.
    persistCartActionToBackend('add', action.payload, state.user);
}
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
	        // Si la quantité est > 0, c'est une mise à jour. Sinon, c'est une suppression.
	        if (action.payload.quantity > 0) {
	          // La quantité est la nouvelle quantité totale, ce qui est correct pour le backend
	          persistCartActionToBackend('update', { ...updatedItem, quantity: action.payload.quantity }, state.user);
	        } else {
	          // Si la quantité est 0, l'article est supprimé par le filtre (ligne 192).
	          // Nous devons appeler 'remove' pour l'article qui vient d'être supprimé.
	          // L'article supprimé est celui qui a la même ID que action.payload.id.
	          // Nous utilisons l'ID de l'article pour la suppression.
	          persistCartActionToBackend('remove', { id: action.payload.id } as CartItem, state.user);
	        }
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

      // Vider le localStorage pour éviter que le panier se recharge au refresh
      if (typeof window !== 'undefined') {
        localStorage.removeItem('milna-cart');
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