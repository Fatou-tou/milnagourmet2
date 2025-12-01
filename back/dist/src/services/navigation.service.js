import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';
const prisma = new PrismaClient();
class NavigationService {
    async getNavigation() {
        try {
            const navigationItems = await prisma.navigation.findMany({
                where: { active: true },
                orderBy: { ordre: 'asc' }
            });
            return navigationItems.map(item => ({
                name: item.nom,
                href: item.href
            }));
        }
        catch (error) {
            console.error('Erreur lors de la récupération de la navigation:', error);
            throw error;
        }
    }
}
export default new NavigationService();
//# sourceMappingURL=navigation.service.js.map