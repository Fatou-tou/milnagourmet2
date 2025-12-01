import { Router } from 'express';
import categorieController from '../controller/categorie.controller.js';
const router = Router();
// Créer une catégorie
router.post('/', categorieController.create);
// Récupérer toutes les catégories
router.get('/', categorieController.findAll);
// Récupérer une catégorie par ID
router.get('/:id', categorieController.findById);
// Mettre à jour une catégorie
router.put('/:id', categorieController.update);
// Supprimer une catégorie
router.delete('/:id', categorieController.delete);
export default router;
//# sourceMappingURL=categorie.route.js.map