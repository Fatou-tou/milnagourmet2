import { api } from './api';
import { CartItem } from '@/types';

export interface CartData {
  id: string;
  userId: string;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}
s

export interface AddToCartData {
  productId: string;
  quantity: number;
}

export interface UpdateCartItemData {
  productId: string;
  quantity: number;
}

class CartService {
  // Récupérer le panier de l'utilisateur
  async getCart(): Promise<CartData | null> {
    const response = await api.get<CartData>('/api/cart');
    return response.data || null;
  }

  // Ajouter un produit au panier
  async addToCart(data: AddToCartData): Promise<void> {
    await api.post('/api/cart', data);
  }

  // Mettre à jour la quantité d'un produit dans le panier
  async updateCartItem(data: UpdateCartItemData): Promise<void> {
    await api.put('/api/cart', data);
  }

  // Supprimer un produit du panier
  async removeFromCart(productId: string): Promise<void> {
    await api.delete(`/api/cart/${productId}`);
  }

  // Vider le panier
  async clearCart(): Promise<void> {
    await api.delete('/api/cart');
  }
}

export const cartService = new CartService();