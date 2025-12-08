import { LocalCartItem, persistCart, clearLocalCart, getLocalCartItems } from '../hooks/useLocalCart';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface CartResponse {
  id: string;
  userId: string;
  items: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

class CartService {

  /**
   * Obtenir le panier (connecté ou guest)
   */
  async getCart(): Promise<CartResponse | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.status === 401) {
        // Utilisateur non connecté, retourner le panier guest
        return null;
      }

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération du panier');
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du panier:', error);
      return null;
    }
  }

  /**
   * Ajouter un article au panier
   */
  async addToCart(item: LocalCartItem): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          productId: item.id,
          quantity: item.quantity,
        }),
      });

      if (response.status === 401) {
        // Utilisateur non connecté, ajouter au panier guest
        const currentCart = getLocalCartItems();
        const existingItem = currentCart.find(i => i.id === item.id);
        let newCartItems;

        if (existingItem) {
          newCartItems = currentCart.map(i => i.id === item.id ? { ...i, quantity: item.quantity } : i);
        } else {
          newCartItems = [...currentCart, item];
        }
        persistCart({ items: newCartItems, updatedAt: Date.now() });
        return;
      }

      if (!response.ok) {
        throw new Error('Erreur lors de l\'ajout au panier');
      }
    } catch (error) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      // Fallback au panier guest
      const currentCart = getLocalCartItems();
      const existingItem = currentCart.find(i => i.id === item.id);
      let newCartItems;

      if (existingItem) {
        newCartItems = currentCart.map(i => i.id === item.id ? { ...i, quantity: item.quantity } : i);
      } else {
        newCartItems = [...currentCart, item];
      }
      persistCart({ items: newCartItems, updatedAt: Date.now() });
    }
  }

  /**
   * Mettre à jour la quantité d'un article
   */
  async updateQuantity(productId: string, quantity: number): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      if (response.status === 401) {
        // Utilisateur non connecté, mettre à jour le panier guest
        const currentCart = getLocalCartItems();
        const newCartItems = currentCart.map(i => i.id === productId ? { ...i, quantity } : i);
        persistCart({ items: newCartItems, updatedAt: Date.now() });
        return;
      }

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour du panier');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du panier:', error);
      // Fallback au panier guest
      const currentCart = getLocalCartItems();
      const newCartItems = currentCart.map(i => i.id === productId ? { ...i, quantity } : i);
      persistCart({ items: newCartItems, updatedAt: Date.now() });
    }
  }

  /**
   * Supprimer un article du panier
   */
  async removeFromCart(productId: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/${productId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.status === 401) {
        // Utilisateur non connecté, supprimer du panier guest
        const currentCart = getLocalCartItems();
        const newCartItems = currentCart.filter(i => i.id !== productId);
        if (newCartItems.length === 0) {
          clearLocalCart();
        } else {
          persistCart({ items: newCartItems, updatedAt: Date.now() });
        }
        return;
      }

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du panier');
      }
    } catch (error) {
      console.error('Erreur lors de la suppression du panier:', error);
      // Fallback au panier guest
      const currentCart = getLocalCartItems();
      const newCartItems = currentCart.filter(i => i.id !== productId);
      if (newCartItems.length === 0) {
        clearLocalCart();
      } else {
        persistCart({ items: newCartItems, updatedAt: Date.now() });
      }
    }
  }

  /**
   * Vider le panier
   */
  async clearCart(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (response.status === 401) {
        // Utilisateur non connecté, vider le panier guest
        clearLocalCart();
        return;
      }

      if (!response.ok) {
        throw new Error('Erreur lors du vidage du panier');
      }
    } catch (error) {
      console.error('Erreur lors du vidage du panier:', error);
      // Fallback au panier guest
      clearLocalCart();
    }
  }

  /**
   * Procédure de checkout
   */
  async checkout(): Promise<{ orderId: number; totalAmount: number }> {
    try {
      const response = await fetch(`${API_BASE_URL}/cart/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur lors du checkout');
      }

      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Erreur lors du checkout:', error);
      throw error;
    }
  }

  /**
   * Fusionner le panier guest avec le panier utilisateur
   */
  async mergeGuestCart(): Promise<void> {
    try {
      const guestItems = getLocalCartItems();
      if (guestItems.length === 0) {
        return;
      }

      // Ajouter chaque article du panier guest au panier utilisateur
      for (const item of guestItems) {
        // Utiliser la version backend de addToCart pour la fusion
        await this.addToCart(item);
      }

      // Vider le panier guest
      clearLocalCart();
    } catch (error) {
      console.error('Erreur lors de la fusion du panier:', error);
    }
  }
}

export const cartService = new CartService();
