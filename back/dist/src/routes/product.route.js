import { Router } from 'express';
import productController from '../controller/product.controller.js';
const router = Router();
// Créer un produit
router.post('/', productController.create);
// Récupérer tous les produits
router.get('/', productController.findAll);
// Récupérer un produit par ID
router.get('/:id', productController.findById);
// Mettre à jour un produit
router.put('/:id', productController.update);
// Supprimer un produit
router.delete('/:id', productController.delete);
export default router;
//# sourceMappingURL=product.route.js.map