import { PrismaClient } from '@prisma/client';
import { prisma } from '../config/database.js';
class CartRepository {
    prisma = prisma;
    // Créer un nouveau panier pour un utilisateur
    async create(data) {
        return await this.prisma.panier.create({
            data
        });
    }
    // Trouver le panier d'un utilisateur
    async findByUserId(utilisateurId) {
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
    async deleteByUserId(utilisateurId) {
        await this.prisma.panier.deleteMany({
            where: { utilisateurId }
        });
    }
    // Ajouter un élément au panier
    async addItem(data) {
        return await this.prisma.elementPanier.create({
            data
        });
    }
    // Mettre à jour un élément du panier
    async updateItem(id, data) {
        return await this.prisma.elementPanier.update({
            where: { id },
            data
        });
    }
    // Supprimer un élément du panier
    async removeItem(id) {
        await this.prisma.elementPanier.delete({
            where: { id }
        });
    }
    // Trouver un élément du panier par panierId et produitId
    async findCartItem(panierId, produitId) {
        return await this.prisma.elementPanier.findFirst({
            where: {
                panierId,
                produitId
            }
        });
    }
    // Vider tous les éléments d'un panier
    async clearCart(panierId) {
        await this.prisma.elementPanier.deleteMany({
            where: { panierId }
        });
    }
    // Fusionner un panier guest avec le panier utilisateur
    async mergeGuestCart(utilisateurId, guestItems) {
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
            }
            else {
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
//# sourceMappingURL=cart.repository.js.map