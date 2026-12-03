import Router from 'express';
import OrdersController from '../controllers/ordersController.js';

const router = Router();

router.post('/webhooks', OrdersController.pointWebhook);

export default router;
