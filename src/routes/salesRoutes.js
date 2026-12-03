import Router from 'express';
import passport from 'passport';
import SalesController from '../controllers/salesController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import { saleCreateSchema } from '../validators/saleValidator.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/', checkPermissions('read', 'all'), SalesController.getAll);
router.post('/', checkPermissions('read', 'all'), validateSchema(saleCreateSchema), SalesController.create);
router.get('/:id', checkPermissions('read', 'all'), validateMongoId, SalesController.getById);
router.post('/:id/cancel', checkPermissions('read', 'all'), validateMongoId, SalesController.cancel);
export default router;
