import cartRepository from '../repository/cart.repository.js';
import type { CartWithItems, CreateCartItemData, UpdateCartItemData } from '../repository/cart.repository.js';
import { prisma } from '../config/database.js';

class CartService {
  private cartRepository = cartRepository;

  // Récupérer le panier d'un utilisateur
  async getUserCart(utilisateurId: number): Promise<CartWithItems | null> {
    try {
      return await this.cartRepository.findByUserId(utilisateurId);
    } catch (error) {
      console.error('Erreur dans le service lors de la récupération du panier:', error);
      throw error;
    }
  }

  // Ajouter un produit au panier
  async addToCart(utilisateurId: number, produitId: number, quantite: number): Promise<void> {
    try {
      // Récupérer ou créer le panier
      let cart = await this.cartRepository.findByUserId(utilisateurId);
      if (!cart) {
        cart = await this.cartRepository.create({ utilisateurId });
      }

      if (!cart) {
        throw new Error('Panier introuvable après création');
      }

      // Vérifier si le produit existe déjà dans le panier
      const existingItem = await this.cartRepository.findCartItem(cart.id, produitId);

      if (existingItem) {
        // Mettre à jour la quantité
        // Récupérer le prix du produit depuis la base de données
        const { prisma } = await import('../config/database.js');
        const produit = await prisma.produit.findUnique({
          where: { id: produitId }
        });

        if (!produit) {
          throw new Error('Produit non trouvé');
        }

        await this.cartRepository.updateItem(existingItem.id, {
          quantite: existingItem.quantite + quantite,
          // Mettre à jour le prix au cas où il aurait changé
          prix: produit.prix
        });
      } else {
        // Récupérer le prix du produit depuis la base de données
        const { prisma } = await import('../config/database.js');
        const produit = await prisma.produit.findUnique({
          where: { id: produitId }
        });

        if (!produit) {
          throw new Error('Produit non trouvé');
        }

        // Ajouter le nouvel élément
        await this.cartRepository.addItem({
          panierId: cart.id,
          produitId,
          quantite,
          prix: produit.prix
        });
      }
    } catch (error) {
      console.error('Erreur dans le service lors de l\'ajout au panier:', error);
      throw error;
    }
  }

  // Mettre à jour la quantité d'un produit dans le panier
  async updateCartItem(utilisateurId: number, produitId: number, quantite: number): Promise<void> {
    try {
      const cart = await this.cartRepository.findByUserId(utilisateurId);
      if (!cart) {
        throw new Error('Panier non trouvé');
      }

      const item = await this.cartRepository.findCartItem(cart.id, produitId);
      if (!item) {
        throw new Error('Produit non trouvé dans le panier');
      }

      if (quantite <= 0) {
        // Supprimer l'élément si quantité <= 0
        await this.cartRepository.removeItem(item.id);
      } else {
        await this.cartRepository.updateItem(item.id, { quantite });
      }
    } catch (error) {
      console.error('Erreur dans le service lors de la mise à jour du panier:', error);
      throw error;
    }
  }

  // Supprimer un produit du panier
  async removeFromCart(utilisateurId: number, produitId: number): Promise<void> {
    try {
      const cart = await this.cartRepository.findByUserId(utilisateurId);
      if (!cart) {
        throw new Error('Panier non trouvé');
      }

      const item = await this.cartRepository.findCartItem(cart.id, produitId);
      if (!item) {
        throw new Error('Produit non trouvé dans le panier');
      }

      await this.cartRepository.removeItem(item.id);
    } catch (error) {
      console.error('Erreur dans le service lors de la suppression du panier:', error);
      throw error;
    }
  }

  // Vider le panier
  async clearCart(utilisateurId: number): Promise<void> {
    try {
      const cart = await this.cartRepository.findByUserId(utilisateurId);
      if (cart) {
        await this.cartRepository.clearCart(cart.id);
      }
    } catch (error) {
      console.error('Erreur dans le service lors du vidage du panier:', error);
      throw error;
    }
  }

  // Fusionner le panier guest avec le panier utilisateur
  async mergeGuestCart(utilisateurId: number, guestItems: { id: string; name: string; price: number; quantity: number; image?: string }[]): Promise<void> {
    try {
      await this.cartRepository.mergeGuestCart(utilisateurId, guestItems);
    } catch (error) {
      console.error('Erreur dans le service lors de la fusion du panier guest:', error);
      throw error;
    }
  }

  // Procédure de checkout avec validation du stock
  async checkout(utilisateurId: number): Promise<{ orderId: number; totalAmount: number }> {
    try {
      const cart = await this.cartRepository.findByUserId(utilisateurId);
      if (!cart || !cart.elements || cart.elements.length === 0) {
        throw new Error('Le panier est vide');
      }

      // Valider le stock pour chaque article
      const { prisma } = await import('../config/database.js');
      let totalAmount = 0;

      for (const element of cart.elements) {
        const product = await prisma.produit.findUnique({
          where: { id: element.produitId }
        });

        if (!product) {
          throw new Error(`Produit ${element.produitId} non trouvé`);
        }

        if (!product.disponible) {
          throw new Error(`Le produit ${product.nom} n'est pas disponible`);
        }

        totalAmount += element.prix * element.quantite;
      }

      // Créer la commande
      const commande = await prisma.commande.create({
        data: {
          utilisateurId,
          nomClient: '', // À remplir depuis les données utilisateur
          telephoneClient: '', // À remplir depuis les données utilisateur
          montantTotal: totalAmount,
          elements: {
            create: cart.elements.map(element => ({
              produitId: element.produitId,
              quantite: element.quantite,
              prix: element.prix
            }))
          }
        }
      });

      // Vider le panier
      await this.cartRepository.clearCart(cart.id);

      return {
        orderId: commande.id,
        totalAmount
      };
    } catch (error) {
      console.error('Erreur lors du checkout:', error);
      throw error;
    }
  }
}

export default new CartService();