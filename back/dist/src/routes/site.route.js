import { Router } from 'express';
import siteController from '../controller/site.controller.js';
const router = Router();
// Routes pour les données du site
router.get('/branding', siteController.getBranding);
router.get('/contact', siteController.getContact);
router.get('/social-media', siteController.getSocialMedia);
router.get('/testimonials', siteController.getTestimonials);
router.get('/testimonials/all', siteController.getAllTestimonials);
router.post('/testimonials', siteController.createTestimonial);
router.put('/testimonials/:id', siteController.updateTestimonial);
router.get('/hero', siteController.getHero);
router.get('/contact-section', siteController.getContactSection);
router.get('/catalog-section', siteController.getCatalogSection);
router.get('/navigation', siteController.getNavigation);
router.get('/store-hours', siteController.getStoreHours);
export default router;
//# sourceMappingURL=site.route.js.map