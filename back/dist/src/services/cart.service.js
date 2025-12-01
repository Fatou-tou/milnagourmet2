import cartRepository from '../repository/cart.repository.js';
class CartService {
    cartRepository = cartRepository;
    // Récupérer le panier d'un utilisateur
    async getUserCart(utilisateurId) {
        try {
            return await this.cartRepository.findByUserId(utilisateurId);
        }
        catch (error) {
            console.error('Erreur dans le service lors de la récupération du panier:', error);
            throw error;
        }
    }
    // Ajouter un produit au panier
    async addToCart(utilisateurId, produitId, quantite) {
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
                await this.cartRepository.updateItem(existingItem.id, {
                    quantite: existingItem.quantite + quantite
                });
            }
            else {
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
        }
        catch (error) {
            console.error('Erreur dans le service lors de l\'ajout au panier:', error);
            throw error;
        }
    }
    // Mettre à jour la quantité d'un produit dans le panier
    async updateCartItem(utilisateurId, produitId, quantite) {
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
            }
            else {
                await this.cartRepository.updateItem(item.id, { quantite });
            }
        }
        catch (error) {
            console.error('Erreur dans le service lors de la mise à jour du panier:', error);
            throw error;
        }
    }
    // Supprimer un produit du panier
    async removeFromCart(utilisateurId, produitId) {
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
        }
        catch (error) {
            console.error('Erreur dans le service lors de la suppression du panier:', error);
            throw error;
        }
    }
    // Vider le panier
    async clearCart(utilisateurId) {
        try {
            const cart = await this.cartRepository.findByUserId(utilisateurId);
            if (cart) {
                await this.cartRepository.clearCart(cart.id);
            }
        }
        catch (error) {
            console.error('Erreur dans le service lors du vidage du panier:', error);
            throw error;
        }
    }
    // Fusionner le panier guest avec le panier utilisateur
    async mergeGuestCart(utilisateurId, guestItems) {
        try {
            await this.cartRepository.mergeGuestCart(utilisateurId, guestItems);
        }
        catch (error) {
            console.error('Erreur dans le service lors de la fusion du panier guest:', error);
            throw error;
        }
    }
}
export default new CartService();
//# sourceMappingURL=cart.service.js.map