import Router from 'express';
import passport from 'passport';
import ProductsController from '../controllers/productsController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import validator from '../validators/product/index.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/', checkPermissions('read', 'all'), ProductsController.getAllProducts);
router.get('/low-stock', checkPermissions('read', 'all'), ProductsController.getLowStockProducts);
router.post('/', checkPermissions('read', 'all'), validateSchema(validator.productCreateSchema), ProductsController.createProduct);
router.get('/:id', checkPermissions('read', 'all'), validateMongoId, ProductsController.getProductById);
router.patch('/:id', checkPermissions('read', 'all'), validateMongoId, validateSchema(validator.productUpdateSchema), ProductsController.updateProduct);
router.delete('/:id', checkPermissions('read', 'all'), validateMongoId, ProductsController.deleteProduct);
export default router;
