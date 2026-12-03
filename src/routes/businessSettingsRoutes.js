import Router from 'express';
import passport from 'passport';

import BusinessSettingsController from '../controllers/businessSettingsController.js';
import checkPermissions from '../middlewares/checkPermissions.js';

const router = Router();

router.use(passport.authenticate('jwt', { session: false }));
router.get('/loyalty', checkPermissions('read', 'all'), BusinessSettingsController.getLoyalty);
router.patch('/loyalty', checkPermissions('read', 'all'), BusinessSettingsController.updateLoyalty);

export default router;
