import Product from '../models/product.js';
import StockAdjustment from '../models/stockAdjustment.js';
import catchAsync from '../utils/catchAsync.js';

const InventoryController = {
  adjustStock: catchAsync(async (req, res) => {
    const { product, quantity, type, reason } = req.body;
    const delta = type === 'sale'
      ? -Math.abs(quantity)
      : type === 'adjustment' ? quantity : Math.abs(quantity);
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: product, active: { $ne: false }, stock: { $gte: delta < 0 ? -delta : 0 } },
      { $inc: { stock: delta } }, { new: true, runValidators: true },
    );
    if (!updatedProduct) return res.sendResponse('Product not found or stock cannot be negative', 400);
    try {
      const adjustment = await StockAdjustment.create({
        product, quantity: delta, type, reason, user: req.user.id || req.user._id,
      });
      return res.sendResponse('Stock adjusted', 201, { adjustment, product: updatedProduct });
    } catch (error) {
      await Product.updateOne({ _id: product }, { $inc: { stock: -delta } });
      throw error;
    }
  }),
  getAdjustments: catchAsync(async (req, res) => {
    const filter = req.query.product ? { product: req.query.product } : {};
    const adjustments = await StockAdjustment.find(filter).populate('product user').sort({ createdAt: -1 });
    return res.sendResponse('List of stock adjustments', 200, adjustments);
  }),
  getLowStock: catchAsync(async (_req, res) => {
    const products = await Product.find({ active: { $ne: false }, $expr: { $lte: ['$stock', '$minStock'] } })
      .populate('category').sort({ stock: 1 });
    return res.sendResponse('List of low-stock products', 200, products);
  }),
};

export default InventoryController;
