import Router from 'express';
import passport from 'passport';
import CategoriesController from '../controllers/categoriesController.js';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import validator from '../validators/category/index.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.get('/', checkPermissions('read', 'all'), CategoriesController.getAllCategories);
router.get('/products', checkPermissions('read', 'all'), CategoriesController.getCategoriesWithProducts);
router.post('/', checkPermissions('read', 'all'), validateSchema(validator.categoryCreateSchema), CategoriesController.createCategory);
router.get('/:id', checkPermissions('read', 'all'), validateMongoId, CategoriesController.getCategoryById);
router.patch('/:id', checkPermissions('read', 'all'), validateMongoId, validateSchema(validator.categoryUpdateSchema), CategoriesController.updateCategory);
router.delete('/:id', checkPermissions('read', 'all'), validateMongoId, CategoriesController.deleteCategory);
export default router;
