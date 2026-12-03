import Product from '../models/product.js';
import Category from '../models/category.js';
import catchAsync from '../utils/catchAsync.js';

const findActiveCategory = (categoryId) => (
  Category.findOne({ _id: categoryId, active: { $ne: false } })
);

const ProductsController = {
  getAllProducts: catchAsync(async (_req, res) => {
    const products = await Product.find({ active: { $ne: false } }).populate('category').sort({ name: 1 });
    return res.sendResponse('List of products', 200, products);
  }),
  getLowStockProducts: catchAsync(async (_req, res) => {
    const products = await Product.find({ active: { $ne: false }, $expr: { $lte: ['$stock', '$minStock'] } })
      .populate('category').sort({ stock: 1 });
    return res.sendResponse('List of low-stock products', 200, products);
  }),
  getProductById: catchAsync(async (req, res) => {
    const product = await Product.findOne({ _id: req.params.id, active: { $ne: false } }).populate('category');
    if (!product) return res.sendResponse('Product not found', 404);
    return res.sendResponse('Product by id', 200, product);
  }),
  createProduct: catchAsync(async (req, res) => {
    const category = await findActiveCategory(req.body.category);
    if (!category) return res.sendResponse('Category not found', 404);

    const product = await Product.create(req.body);
    return res.sendResponse('Product created', 201, product);
  }),
  updateProduct: catchAsync(async (req, res) => {
    if (req.body.category) {
      const category = await findActiveCategory(req.body.category);
      if (!category) return res.sendResponse('Category not found', 404);
    }

    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, active: { $ne: false } }, req.body,
      { new: true, runValidators: true },
    );
    if (!product) return res.sendResponse('Product not found', 404);
    return res.sendResponse('Product updated', 200, product);
  }),
  deleteProduct: catchAsync(async (req, res) => {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, active: { $ne: false } }, { active: false }, { new: true },
    );
    if (!product) return res.sendResponse('Product not found', 404);
    return res.sendResponse('Product deactivated', 200, { ok: true });
  }),
};

export default ProductsController;
