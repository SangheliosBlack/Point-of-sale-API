import PaymentMethod from '../models/paymentMethod.js';
import catchAsync from '../utils/catchAsync.js';

const PaymentMethodsController = {
  getAll: catchAsync(async (_req, res) => {
    const methods = await PaymentMethod.find({ active: { $ne: false } }).sort({ name: 1 });
    return res.sendResponse('List of payment methods', 200, methods);
  }),

  create: catchAsync(async (req, res) => {
    const method = await PaymentMethod.create(req.body);
    return res.sendResponse('Payment method created', 201, method);
  }),

  update: catchAsync(async (req, res) => {
    const method = await PaymentMethod.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!method) return res.sendResponse('Payment method not found', 404);
    return res.sendResponse('Payment method updated', 200, method);
  }),

  remove: catchAsync(async (req, res) => {
    const method = await PaymentMethod.findByIdAndUpdate(
      req.params.id,
      { active: false },
      { new: true },
    );
    if (!method) return res.sendResponse('Payment method not found', 404);
    return res.sendResponse('Payment method deactivated', 200, { ok: true });
  }),
};

export default PaymentMethodsController;
