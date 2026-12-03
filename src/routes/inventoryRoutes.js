import Router from 'express';
import passport from 'passport';
import InventoryController from '../controllers/inventoryController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateSchema from '../middlewares/validate-schema.js';
import validator from '../validators/inventory/index.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/low-stock', checkPermissions('read', 'all'), InventoryController.getLowStock);
router.get('/adjustments', checkPermissions('read', 'all'), InventoryController.getAdjustments);
router.post('/adjustments', checkPermissions('read', 'all'), validateSchema(validator.stockAdjustmentSchema), InventoryController.adjustStock);
export default router;
