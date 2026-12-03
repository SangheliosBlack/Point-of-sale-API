import Client from '../models/client.js';
import Order from '../models/order.js';
import PaymentMethod from '../models/paymentMethod.js';
import Product from '../models/product.js';
import catchAsync from '../utils/catchAsync.js';
import mercadoPagoPointService from '../services/mercadoPagoPointService.js';
import { randomUUID } from 'node:crypto';
import crypto from 'node:crypto';
import BusinessSetting from '../models/businessSetting.js';

const createFolio = () => `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const awardLoyaltyPoints = async (order) => {
  if (!order.customer || order.loyaltyPointsAwarded) return;

  const settings = await BusinessSetting.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { loyaltyPointsPerCurrencyUnit: 0.1 } },
    { upsert: true, new: true },
  );
  const points = Math.floor(order.total * settings.loyaltyPointsPerCurrencyUnit);
  const claimed = await Order.findOneAndUpdate(
    { _id: order._id, loyaltyPointsAwarded: false },
    {
      $set: {
        loyaltyPointsAwarded: true,
        loyaltyPointsAmount: points,
      },
    },
    { new: true },
  );
  if (!claimed) return;

  if (points <= 0) {
    return;
  }

  await Client.findByIdAndUpdate(order.customer, {
    $inc: { loyaltyPoints: points },
  });
  order.loyaltyPointsAwarded = true;
  order.loyaltyPointsAmount = points;
  await order.save();
};

const reverseLoyaltyPoints = async (order) => {
  if (!order.customer || !order.loyaltyPointsAwarded || order.loyaltyPointsReversed) {
    return;
  }

  if (order.loyaltyPointsAmount > 0) {
    await Client.findByIdAndUpdate(order.customer, {
      $inc: { loyaltyPoints: -order.loyaltyPointsAmount },
    });
  }
  order.loyaltyPointsReversed = true;
  await order.save();
};

const allowedTransitions = {
  PENDING: ['SENT_TO_KITCHEN', 'CANCELLED'],
  SENT_TO_KITCHEN: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const OrdersController = {
  getAll: catchAsync(async (req, res) => {
    const filter = {};
    if (req.query.status) {
      const statuses = req.query.status
        .split(',')
        .map((status) => status.trim())
        .filter(Boolean);
      filter.status = statuses.length > 1 ? { $in: statuses } : statuses[0];
    }
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    if (req.query.search) {
      const search = new RegExp(req.query.search, 'i');
      filter.$or = [{ folio: search }, { type: search }, { status: search }];
    }
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
      100,
    );

    const sortField = ['createdAt', 'total', 'folio'].includes(req.query.sortBy)
      ? req.query.sortBy
      : 'createdAt';
    const sortDirection = req.query.sortOrder === 'asc' ? 1 : -1;
    const [orders, totalDocuments] = await Promise.all([
      Order.find(filter)
        .populate('customer')
        .populate('paymentMethod', 'name code')
        .sort({ [sortField]: sortDirection })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    return res.sendResponse('List of orders', 200, orders, {
      page,
      limit,
      totalDocuments,
      totalPages: Math.ceil(totalDocuments / limit),
    });
  }),

  getById: catchAsync(async (req, res) => {
    const order = await Order.findById(req.params.id)
      .populate('customer')
      .populate('paymentMethod', 'name code');

    if (!order) return res.sendResponse('Order not found', 404);
    return res.sendResponse('Order by id', 200, order);
  }),

  create: catchAsync(async (req, res) => {
    const {
      type,
      customerId,
      tableId,
      tableSessionId,
      items,
      discount = 0,
      tax = 0,
      note = '',
    } = req.body;

    const [products, customer] = await Promise.all([
      Product.find({
        _id: { $in: items.map((item) => item.productId) },
        active: { $ne: false },
      }),
      customerId ? Client.findOne({ _id: customerId, active: { $ne: false } }) : null,
    ]);

    if (customerId && !customer) return res.sendResponse('Client not found', 404);

    const productMap = new Map(products.map((product) => [product.id.toString(), product]));
    const orderItems = items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Product not found: ${item.productId}`);

      return {
        product: product._id,
        name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: product.price * item.quantity,
        note: item.note || '',
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
    const total = Math.max(0, subtotal - discount + tax);
    const order = await Order.create({
      folio: createFolio(),
      type,
      customer: customer?._id,
      table: tableId || undefined,
      tableSession: tableSessionId || undefined,
      items: orderItems,
      subtotal,
      discount,
      tax,
      total,
      note,
      createdBy: req.user.id,
    });

    return res.sendResponse('Order created', 201, order);
  }),

  updateStatus: catchAsync(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.sendResponse('Order not found', 404);

    const nextStatus = req.body.status;
    if (!allowedTransitions[order.status]?.includes(nextStatus)) {
      return res.sendResponse(
        `Invalid status transition from ${order.status} to ${nextStatus}`,
        409,
      );
    }

    order.status = nextStatus;
    await order.save();
    return res.sendResponse('Order status updated', 200, order);
  }),

  pay: catchAsync(async (req, res) => {
    const { paymentMethodId, amount } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.sendResponse('Order not found', 404);
    if (order.status !== 'DELIVERED') {
      return res.sendResponse('Order must be delivered before payment', 409);
    }
    if (order.paymentStatus === 'PAID') {
      return res.sendResponse('Order is already paid', 409);
    }
    if (amount < order.total) {
      return res.sendResponse('Payment amount is less than order total', 400);
    }

    const paymentMethod = await PaymentMethod.findOne({
      _id: paymentMethodId,
      active: { $ne: false },
    });
    if (!paymentMethod) return res.sendResponse('Payment method not found', 404);

    order.paymentStatus = 'PAID';
    order.paymentMethod = paymentMethod._id;
    order.paidAt = new Date();
    order.paidBy = req.user.id;
    await order.save();
    await awardLoyaltyPoints(order);

    return res.sendResponse('Order payment completed', 200, order);
  }),

  startPointPayment: catchAsync(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.sendResponse('Order not found', 404);
    if (order.paymentStatus === 'PAID') {
      return res.sendResponse('Order is already paid', 409);
    }
    if (order.pointOrderId && ['created', 'at_terminal', 'action_required'].includes(order.pointStatus)) {
      return res.sendResponse('Order already has an active Point payment', 409, {
        orderId: order.id,
        pointOrderId: order.pointOrderId,
        pointStatus: order.pointStatus,
      });
    }

    const idempotencyKey = randomUUID();
    const pointOrder = await mercadoPagoPointService.createOrder({
      externalReference: order.id,
      totalAmount: order.total,
      idempotencyKey,
    });

    order.pointOrderId = pointOrder.id;
    order.pointStatus = pointOrder.status || 'created';
    order.pointStatusDetail = pointOrder.status_detail;
    order.pointIdempotencyKey = idempotencyKey;
    await order.save();

    return res.sendResponse('Point payment started', 201, {
      orderId: order.id,
      pointOrderId: order.pointOrderId,
      pointStatus: order.pointStatus,
      pointStatusDetail: order.pointStatusDetail,
    });
  }),

  getPointPaymentStatus: catchAsync(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.sendResponse('Order not found', 404);
    if (!order.pointOrderId) {
      return res.sendResponse('Point payment has not been started', 409);
    }

    const pointOrder = await mercadoPagoPointService.getOrder(order.pointOrderId);
    await OrdersController.syncPointPayment(order, pointOrder);

    return res.sendResponse('Point payment status', 200, {
      orderId: order.id,
      pointOrderId: order.pointOrderId,
      pointStatus: order.pointStatus,
      pointStatusDetail: order.pointStatusDetail,
      paymentStatus: order.paymentStatus,
    });
  }),

  cancelPointPayment: catchAsync(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.sendResponse('Order not found', 404);
    if (!order.pointOrderId) {
      return res.sendResponse('Point payment has not been started', 409);
    }

    const pointOrder = await mercadoPagoPointService.cancelOrder(order.pointOrderId);
    await OrdersController.syncPointPayment(order, pointOrder);
    return res.sendResponse('Point payment canceled', 200, {
      orderId: order.id,
      pointOrderId: order.pointOrderId,
      pointStatus: order.pointStatus,
      paymentStatus: order.paymentStatus,
    });
  }),

  pointWebhook: catchAsync(async (req, res) => {
    const pointOrderId = req.body?.data?.id || req.body?.id || req.query?.['data.id'];
    const requestId = req.headers['x-request-id'];
    const signature = req.headers['x-signature'];
    if (process.env.NODE_ENV === 'production' && !OrdersController.isValidPointSignature({
      pointOrderId,
      requestId,
      signature,
    })) {
      return res.sendResponse('Invalid Mercado Pago webhook signature', 401);
    }

    if (!pointOrderId) return res.sendResponse('Webhook received without order id', 400);

    const order = await Order.findOne({ pointOrderId });
    if (order) {
      const pointOrder = await mercadoPagoPointService.getOrder(pointOrderId);
      await OrdersController.syncPointPayment(order, pointOrder);
    }

    return res.sendResponse('Webhook processed', 200, { received: true });
  }),

  simulatePointPayment: catchAsync(async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
      return res.sendResponse('Point payment simulation is disabled in production', 404);
    }

    const allowedStatuses = [
      'processed',
      'failed',
      'canceled',
      'expired',
      'action_required',
      'refunded',
    ];
    if (!allowedStatuses.includes(req.body.status)) {
      return res.sendResponse('Invalid Point test status', 400);
    }

    const order = await Order.findById(req.params.id);
    if (!order?.pointOrderId) {
      return res.sendResponse('Point payment has not been started', 409);
    }

    const pointOrder = await mercadoPagoPointService.simulateStatus(
      order.pointOrderId,
      req.body.status,
    );
    await OrdersController.syncPointPayment(order, pointOrder);
    return res.sendResponse('Point payment simulated', 200, {
      orderId: order.id,
      pointOrderId: order.pointOrderId,
      pointStatus: order.pointStatus,
      paymentStatus: order.paymentStatus,
    });
  }),

  isValidPointSignature: ({ pointOrderId, requestId, signature }) => {
    if (!process.env.MERCADO_PAGO_WEBHOOK_SECRET) return false;
    if (!pointOrderId || !requestId || !signature) return false;

    const signatureParts = Object.fromEntries(
      signature.split(',').map((part) => part.split('=')),
    );
    const timestamp = signatureParts.ts;
    const receivedHash = signatureParts.v1;
    if (!timestamp || !receivedHash) return false;

    const manifest = `id:${pointOrderId};request-id:${requestId};ts:${timestamp};`;
    const expectedHash = crypto
      .createHmac('sha256', process.env.MERCADO_PAGO_WEBHOOK_SECRET)
      .update(manifest)
      .digest('hex');
    const expectedBuffer = Buffer.from(expectedHash, 'utf8');
    const receivedBuffer = Buffer.from(receivedHash, 'utf8');

    return expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  },

  syncPointPayment: async (order, pointOrder) => {
    const status = pointOrder.status;
    order.pointStatus = status;
    order.pointStatusDetail = pointOrder.status_detail;

    if (status === 'processed') {
      order.paymentStatus = 'PAID';
      order.paidAt = order.paidAt || new Date();
    } else if (status === 'failed') {
      order.paymentStatus = 'FAILED';
    } else if (status === 'canceled') {
      order.paymentStatus = 'CANCELLED';
    } else if (status === 'expired') {
      order.paymentStatus = 'EXPIRED';
    } else if (status === 'refunded') {
      order.paymentStatus = 'REFUNDED';
      await reverseLoyaltyPoints(order);
    }

    await order.save();
    if (status === 'processed') await awardLoyaltyPoints(order);
  },
};

export default OrdersController;
