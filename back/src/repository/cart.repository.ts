import { PrismaClient } from '@prisma/client';
import type { Panier, ElementPanier, Produit } from '@prisma/client';

const prisma = new PrismaClient();

export interface ElementPanierWithProduit extends ElementPanier {
  produit?: Produit | null;
}

export interface CartWithItems extends Panier {
  elements?: ElementPanierWithProduit[];
}

export interface CreateCartData {
  utilisateurId: number;
}

export interface CreateCartItemData {
  panierId: number;
  produitId: number;
  quantite: number;
  prix: number;
}

export interface UpdateCartItemData {
  quantite?: number;
  prix?: number;
}

class CartRepository {
  private prisma: PrismaClient = prisma;

  // Créer un nouveau panier pour un utilisateur
  async create(data: CreateCartData): Promise<Panier> {
    return await this.prisma.panier.create({
      data
    });
  }

  // Trouver le panier d'un utilisateur
  async findByUserId(utilisateurId: number): Promise<CartWithItems | null> {
    return await this.prisma.panier.findFirst({
      where: { utilisateurId },
      include: {
        elements: {
          include: {
            produit: true
          }
        }
      }
    });
  }

  // Supprimer le panier d'un utilisateur
  async deleteByUserId(utilisateurId: number): Promise<void> {
    await this.prisma.panier.deleteMany({
      where: { utilisateurId }
    });
  }

  // Ajouter un élément au panier
  async addItem(data: CreateCartItemData): Promise<ElementPanier> {
    return await this.prisma.elementPanier.create({
      data
    });
  }

  // Mettre à jour un élément du panier
  async updateItem(id: number, data: UpdateCartItemData): Promise<ElementPanier> {
    return await this.prisma.elementPanier.update({
      where: { id },
      data
    });
  }

  // Supprimer un élément du panier
  async removeItem(id: number): Promise<void> {
    await this.prisma.elementPanier.delete({
      where: { id }
    });
  }

  // Trouver un élément du panier par panierId et produitId
  async findCartItem(panierId: number, produitId: number): Promise<ElementPanier | null> {
    return await this.prisma.elementPanier.findFirst({
      where: {
        panierId,
        produitId
      }
    });
  }

  // Vider tous les éléments d'un panier
  async clearCart(panierId: number): Promise<void> {
    await this.prisma.elementPanier.deleteMany({
      where: { panierId }
    });
  }

  // Fusionner un panier guest avec le panier utilisateur
  async mergeGuestCart(utilisateurId: number, guestItems: { id: string; name: string; price: number; quantity: number; image?: string }[]): Promise<void> {
    // Récupérer ou créer le panier utilisateur
    let cart = await this.findByUserId(utilisateurId);
    if (!cart) {
      cart = await this.create({ utilisateurId });
    }

    if (!cart) {
      throw new Error('Panier introuvable après création');
    }

    // Traiter chaque élément du panier guest
    for (const guestItem of guestItems) {
      const produitId = parseInt(guestItem.id);

      // Vérifier si le produit existe encore
      const produit = await this.prisma.produit.findUnique({
        where: { id: produitId }
      });

      if (!produit || !produit.disponible) {
        // Produit supprimé ou indisponible, ignorer
        continue;
      }

      // Chercher si cet élément existe déjà dans le panier utilisateur
      const existingItem = await this.findCartItem(cart.id, produitId);

      if (existingItem) {
        // Additionner les quantités
        await this.updateItem(existingItem.id, {
          quantite: existingItem.quantite + guestItem.quantity
        });
      } else {
        // Ajouter le nouvel élément
        await this.addItem({
          panierId: cart.id,
          produitId,
          quantite: guestItem.quantity,
          prix: produit.prix // Utiliser le prix actuel du produit
        });
      }
    }
  }
}

export default new CartRepository();