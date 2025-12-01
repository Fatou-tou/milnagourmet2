import { Router } from 'express';
import orderController from '../controller/order.controller.js';
const router = Router();
// Créer une nouvelle commande
router.post('/', orderController.create);
// Récupérer toutes les commandes
router.get('/', orderController.getAll);
// Récupérer une commande par ID
router.get('/:id', orderController.getById);
// Mettre à jour le statut d'une commande
router.put('/:id/status', orderController.updateStatus);
export default router;
//# sourceMappingURL=order.route.js.map