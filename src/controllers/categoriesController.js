import Category from '../models/category.js';
import Product from '../models/product.js';
import catchAsync from '../utils/catchAsync.js';

const CategoriesController = {
  getAllCategories: catchAsync(async (_req, res) => {
    const categories = await Category.find({ active: { $ne: false } }).sort({ name: 1 });
    return res.sendResponse('List of categories', 200, categories);
  }),
  getCategoriesWithProducts: catchAsync(async (_req, res) => {
    const [categories, products] = await Promise.all([
      Category.find({ active: { $ne: false } }).sort({ name: 1 }).lean(),
      Product.find({ active: { $ne: false } }).sort({ name: 1 }).lean(),
    ]);

    const productsByCategory = new Map();
    for (const product of products) {
      const categoryId = product.category?.toString();
      if (!categoryId) continue;

      const categoryProducts = productsByCategory.get(categoryId) || [];
      categoryProducts.push({
        id: product._id,
        name: product.name,
        description: product.description || '',
        price: product.price,
        active: product.active,
      });
      productsByCategory.set(categoryId, categoryProducts);
    }

    const categoriesWithProducts = categories.map((category) => ({
      id: category._id,
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      active: category.active,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
      products: productsByCategory.get(category._id.toString()) || [],
    }));

    return res.sendResponse(
      'List of categories with products',
      200,
      categoriesWithProducts,
    );
  }),
  getCategoryById: catchAsync(async (req, res) => {
    const category = await Category.findOne({ _id: req.params.id, active: { $ne: false } });
    if (!category) return res.sendResponse('Category not found', 404);
    return res.sendResponse('Category by id', 200, category);
  }),
  createCategory: catchAsync(async (req, res) => {
    const category = await Category.create(req.body);
    return res.sendResponse('Category created', 201, category);
  }),
  updateCategory: catchAsync(async (req, res) => {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, active: { $ne: false } }, req.body,
      { new: true, runValidators: true },
    );
    if (!category) return res.sendResponse('Category not found', 404);
    return res.sendResponse('Category updated', 200, category);
  }),
  deleteCategory: catchAsync(async (req, res) => {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, active: { $ne: false } }, { active: false }, { new: true },
    );
    if (!category) return res.sendResponse('Category not found', 404);
    return res.sendResponse('Category deactivated', 200, { ok: true });
  }),
};

export default CategoriesController;
