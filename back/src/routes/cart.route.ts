import { Router } from 'express';
import cartController from '../controller/cart.controller.js';
import { authenticateToken } from '../utils/auth.middleware.js';

const router = Router();

// Toutes les routes du panier nécessitent une authentification
router.use(authenticateToken);

// GET /api/cart - Récupérer le panier de l'utilisateur
router.get('/', cartController.getCart.bind(cartController));

// POST /api/cart - Ajouter un produit au panier
router.post('/', cartController.addToCart.bind(cartController));

// PUT /api/cart - Mettre à jour la quantité d'un produit dans le panier
router.put('/', cartController.updateCartItem.bind(cartController));

// DELETE /api/cart/:productId - Supprimer un produit du panier
router.delete('/:productId', cartController.removeFromCart.bind(cartController));

// DELETE /api/cart - Vider le panier
router.delete('/', cartController.clearCart.bind(cartController));

// POST /api/cart/checkout - Procedure de checkout
router.post('/checkout', cartController.checkout.bind(cartController));

export default router;