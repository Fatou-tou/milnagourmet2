import { StatusCodes } from 'http-status-codes';
import { jsonResponse } from '../utils/index.js';
import deliveryZoneService from '../services/deliveryZone.service.js';
class DeliveryZoneController {
    // Récupérer toutes les zones de livraison actives
    async getAllActive(req, res, next) {
        try {
            const zones = await deliveryZoneService.getAllActiveDeliveryZones();
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Zones de livraison récupérées avec succès',
                data: zones
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Récupérer une zone de livraison par ID
    async getById(req, res, next) {
        try {
            const id = parseInt(req.params.id || '');
            if (isNaN(id)) {
                return res.status(StatusCodes.BAD_REQUEST).json(jsonResponse({
                    status: 'error',
                    message: 'ID de zone de livraison invalide'
                }));
            }
            const zone = await deliveryZoneService.getDeliveryZoneById(id);
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Zone de livraison récupérée avec succès',
                data: zone
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Créer une nouvelle zone de livraison
    async create(req, res, next) {
        try {
            const { name, deliveryFee, estimatedTime, areas } = req.body;
            if (!name || !deliveryFee || !estimatedTime) {
                return res.status(StatusCodes.BAD_REQUEST).json(jsonResponse({
                    status: 'error',
                    message: 'Nom, frais de livraison et temps estimé sont requis'
                }));
            }
            const zone = await deliveryZoneService.createDeliveryZone({
                name,
                deliveryFee: parseInt(deliveryFee),
                estimatedTime,
                areas
            });
            res.status(StatusCodes.CREATED).json(jsonResponse({
                status: 'success',
                message: 'Zone de livraison créée avec succès',
                data: zone
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Mettre à jour une zone de livraison
    async update(req, res, next) {
        try {
            const id = parseInt(req.params.id || '');
            if (isNaN(id)) {
                return res.status(StatusCodes.BAD_REQUEST).json(jsonResponse({
                    status: 'error',
                    message: 'ID de zone de livraison invalide'
                }));
            }
            const { name, deliveryFee, estimatedTime, active } = req.body;
            const zone = await deliveryZoneService.updateDeliveryZone(id, {
                name,
                deliveryFee: deliveryFee ? parseInt(deliveryFee) : undefined,
                estimatedTime,
                active
            });
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Zone de livraison mise à jour avec succès',
                data: zone
            }));
        }
        catch (error) {
            next(error);
        }
    }
    // Supprimer une zone de livraison
    async delete(req, res, next) {
        try {
            const id = parseInt(req.params.id || '');
            if (isNaN(id)) {
                return res.status(StatusCodes.BAD_REQUEST).json(jsonResponse({
                    status: 'error',
                    message: 'ID de zone de livraison invalide'
                }));
            }
            await deliveryZoneService.deleteDeliveryZone(id);
            res.status(StatusCodes.OK).json(jsonResponse({
                status: 'success',
                message: 'Zone de livraison supprimée avec succès'
            }));
        }
        catch (error) {
            next(error);
        }
    }
}
export default new DeliveryZoneController();
//# sourceMappingURL=deliveryZone.controller.js.map