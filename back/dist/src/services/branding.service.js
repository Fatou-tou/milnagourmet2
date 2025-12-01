import { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/AppError.js';
const prisma = new PrismaClient();
class BrandingService {
    async getBranding() {
        try {
            const branding = await prisma.marque.findFirst();
            if (!branding) {
                throw new AppError('Données de branding non trouvées', 404);
            }
            return {
                logo: branding.logo,
                slogan: branding.slogan,
                tagline: branding.accroche
            };
        }
        catch (error) {
            console.error('Erreur lors de la récupération du branding:', error);
            throw error;
        }
    }
}
export default new BrandingService();
//# sourceMappingURL=branding.service.js.map