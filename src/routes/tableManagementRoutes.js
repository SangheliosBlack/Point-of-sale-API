import Router from 'express';
import passport from 'passport';
import checkPermissions from '../middlewares/checkPermissions.js';
import validateMongoId from '../middlewares/validateMongoId.js';
import validateSchema from '../middlewares/validate-schema.js';
import TableManagementController from '../controllers/tableManagementController.js';
import {
  tableCreateSchema,
  tableUpdateSchema,
  zoneCreateSchema,
  zoneUpdateSchema,
} from '../validators/tableValidator.js';

const router = Router();
router.use(passport.authenticate('jwt', { session: false }));
router.use(checkPermissions('read', 'all'));

router.get('/zones', TableManagementController.listZones);
router.post('/zones', validateSchema(zoneCreateSchema), TableManagementController.createZone);
router.patch('/zones/:id', validateMongoId, validateSchema(zoneUpdateSchema), TableManagementController.updateZone);
router.delete('/zones/:id', validateMongoId, TableManagementController.deleteZone);

router.get('/', TableManagementController.listTables);
router.post('/', validateSchema(tableCreateSchema), TableManagementController.createTable);
router.patch('/:id', validateMongoId, validateSchema(tableUpdateSchema), TableManagementController.updateTable);
router.delete('/:id', validateMongoId, TableManagementController.deleteTable);

export default router;
