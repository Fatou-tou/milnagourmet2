import type { Request, Response, NextFunction } from 'express';
import cartService from '../services/cart.service.js';
import { jsonResponse, AppError } from '../utils/index.js';
import { StatusCodes } from 'http-status-codes';

//TODO: refaire le service cartservice avec les bonnes pratiques 


class CartController {
  private cartService = cartService;

  // Récupérer le panier de l'utilisateur connecté
  async getCart(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('Utilisateur non authentifié', StatusCodes.UNAUTHORIZED);
      }

      const cart = await this.cartService.getUserCart(parseInt(userId));

      // Adapter les données pour le frontend
      const adaptedCart = cart ? {
        id: cart.id.toString(),
        userId: cart.utilisateurId.toString(),
        items: (cart.elements ?? []).map(element => ({
          id: element.produitId.toString(),
          name: element.produit?.nom || '',
          description: element.produit?.description || '',
          price: element.prix,
          quantity: element.quantite,
          image: element.produit?.image || ''
        })),
        createdAt: cart.creeLe.toISOString(),
        updatedAt: cart.modifieLe.toISOString()
      } : null;

      res.status(StatusCodes.OK).json(
        jsonResponse({
          status: 'success',
          message: 'Panier récupéré avec succès',
          data: adaptedCart
        })
      );
    } catch (error) {
      next(error);
    }
  }

  // Ajouter un produit au panier
  async addToCart(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('Utilisateur non authentifié', StatusCodes.UNAUTHORIZED);
      }

      const { productId, quantity } = req.body;

      if (!productId || !quantity || quantity <= 0) {
        throw new AppError('ID du produit et quantité valide requis', StatusCodes.BAD_REQUEST);
      }

      await this.cartService.addToCart(parseInt(userId), parseInt(productId), quantity);

      res.status(StatusCodes.OK).json(
        jsonResponse({
          status: 'success',
          message: 'Produit ajouté au panier avec succès'
        })
      );
    } catch (error) {
      next(error);
    }
  }

  // Mettre à jour la quantité d'un produit dans le panier
  async updateCartItem(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('Utilisateur non authentifié', StatusCodes.UNAUTHORIZED);
      }

      const { productId, quantity } = req.body;

      if (!productId || quantity === undefined || quantity < 0) {
        throw new AppError('ID du produit et quantité valide requis', StatusCodes.BAD_REQUEST);
      }

      await this.cartService.updateCartItem(parseInt(userId), parseInt(productId), quantity);

      res.status(StatusCodes.OK).json(
        jsonResponse({
          status: 'success',
          message: 'Quantité mise à jour avec succès'
        })
      );
    } catch (error) {
      next(error);
    }
  }

  // Supprimer un produit du panier
  async removeFromCart(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('Utilisateur non authentifié', StatusCodes.UNAUTHORIZED);
      }

      const { productId } = req.params;

      if (!productId) {
        throw new AppError('ID du produit requis', StatusCodes.BAD_REQUEST);
      }

      await this.cartService.removeFromCart(parseInt(userId), parseInt(productId));

      res.status(StatusCodes.OK).json(
        jsonResponse({
          status: 'success',
          message: 'Produit supprimé du panier avec succès'
        })
      );
    } catch (error) {
      next(error);
    }
  }

  // Vider le panier
  async clearCart(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('Utilisateur non authentifié', StatusCodes.UNAUTHORIZED);
      }

      await this.cartService.clearCart(parseInt(userId));

      res.status(StatusCodes.OK).json(
        jsonResponse({
          status: 'success',
          message: 'Panier vidé avec succès'
        })
      );
    } catch (error) {
      next(error);
    }
  }
}

export default new CartController();
  // Procedure de checkout
  async checkout(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        throw new AppError('Utilisateur non authentifie', StatusCodes.UNAUTHORIZED);
      }

      const result = await this.cartService.checkout(parseInt(userId));

      res.status(StatusCodes.OK).json(
        jsonResponse({
          status: 'success',
          message: 'Commande creee avec succes',
          data: {
            orderId: result.orderId,
            totalAmount: result.totalAmount
          }
        })
      );
    } catch (error) {
      next(error);
}

export default new CartController();
