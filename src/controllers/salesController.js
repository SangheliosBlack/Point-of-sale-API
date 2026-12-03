import mongoose from 'mongoose';
import Client from '../models/client.js';
import PaymentMethod from '../models/paymentMethod.js';
import Product from '../models/product.js';
import Sale from '../models/sale.js';
import CashRegister from '../models/cashRegister.js';
import catchAsync from '../utils/catchAsync.js';

const createFolio = () => `V-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const SalesController = {
  getAll: catchAsync(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
    }
    const sales = await Sale.find(filter)
      .populate('customer', 'nombre correo')
      .populate('paymentMethod', 'name code')
      .populate('cashier', 'name email')
      .sort({ createdAt: -1 });
    return res.sendResponse('List of sales', 200, sales);
  }),

  getById: catchAsync(async (req, res) => {
    const sale = await Sale.findById(req.params.id)
      .populate('customer', 'nombre correo')
      .populate('paymentMethod', 'name code')
      .populate('cashier', 'name email');
    if (!sale) return res.sendResponse('Sale not found', 404);
    return res.sendResponse('Sale by id', 200, sale);
  }),

  create: catchAsync(async (req, res, next) => {
    const session = await mongoose.startSession();
    try {
      let createdSale;
      await session.withTransaction(async () => {
        const { items, customerId, paymentMethodId, discount = 0, tax = 0 } = req.body;
        const [paymentMethod, customer, cashRegister] = await Promise.all([
          PaymentMethod.findOne({ _id: paymentMethodId, active: { $ne: false } }).session(session),
          customerId ? Client.findOne({ _id: customerId, active: { $ne: false } }).session(session) : null,
          CashRegister.findOne({ status: 'open' }).session(session),
        ]);
        if (!paymentMethod) throw new Error('Payment method not found');
        if (customerId && !customer) throw new Error('Client not found');

        const saleItems = [];
        let subtotal = 0;
        for (const item of items) {
          const product = await Product.findOneAndUpdate(
            { _id: item.productId, active: { $ne: false }, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
            { new: true, session },
          );
          if (!product) throw new Error(`Insufficient stock or product not found: ${item.productId}`);
          const itemDiscount = item.discount || 0;
          const total = product.price * item.quantity - itemDiscount;
          subtotal += total;
          saleItems.push({
            product: product._id,
            name: product.name,
            sku: product.sku,
            quantity: item.quantity,
            unitPrice: product.price,
            discount: itemDiscount,
            total,
          });
        }

        const total = Math.max(0, subtotal - discount + tax);
        const [sale] = await Sale.create([{
          folio: createFolio(),
          customer: customer?._id,
          items: saleItems,
          subtotal,
          discount,
          tax,
          total,
          paymentMethod: paymentMethod._id,
          cashier: req.user.id,
          cashRegister: cashRegister?._id,
        }], { session });
        if (cashRegister) {
          cashRegister.movements.push({
            type: 'sale',
            amount: total,
            user: req.user.id,
            sale: sale._id,
          });
          await cashRegister.save({ session });
        }
        createdSale = sale;
      });
      return res.sendResponse('Sale created', 201, createdSale);
    } catch (error) {
      return next(error);
    } finally {
      await session.endSession();
    }
  }),

  cancel: catchAsync(async (req, res) => {
    const sale = await Sale.findOneAndUpdate(
      { _id: req.params.id, status: 'completed' },
      { status: 'cancelled', cancelledAt: new Date(), cancelledBy: req.user.id },
      { new: true },
    );
    if (!sale) return res.sendResponse('Completed sale not found', 404);
    for (const item of sale.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    return res.sendResponse('Sale cancelled', 200, sale);
  }),
};

export default SalesController;
