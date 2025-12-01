import { Router } from 'express';
import productController from '../controller/product.controller.js';
import { requireAdmin } from '../utils/admin.middleware.js';

const router = Router();

// Créer un produit (ADMIN)
router.post('/', requireAdmin, productController.create);

// Récupérer tous les produits
router.get('/', productController.findAll);

// Récupérer un produit par ID
router.get('/:id', productController.findById);

// Mettre à jour un produit (ADMIN)
router.put('/:id', requireAdmin, productController.update);

// Supprimer un produit (ADMIN)
router.delete('/:id', requireAdmin, productController.delete);

export default router;