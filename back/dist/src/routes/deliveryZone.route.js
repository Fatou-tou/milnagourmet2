import { Router } from 'express';
import deliveryZoneController from '../controller/deliveryZone.controller.js';
const router = Router();
// Routes pour les zones de livraison
router.get('/', deliveryZoneController.getAllActive);
router.get('/:id', deliveryZoneController.getById);
router.post('/', deliveryZoneController.create);
router.put('/:id', deliveryZoneController.update);
router.delete('/:id', deliveryZoneController.delete);
export default router;
//# sourceMappingURL=deliveryZone.route.js.map