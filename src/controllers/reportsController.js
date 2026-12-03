import Order from '../models/order.js';
import catchAsync from '../utils/catchAsync.js';

const ReportsController = {
  salesSummary: catchAsync(async (req, res) => {
    const match = { paymentStatus: 'PAID' };
    if (req.query.from || req.query.to) {
      match.createdAt = {};
      if (req.query.from) match.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) match.createdAt.$lte = new Date(req.query.to);
    }
    const [summary] = await Order.aggregate([
      { $match: match },
      { $group: {
        _id: null,
        salesCount: { $sum: 1 },
        subtotal: { $sum: '$subtotal' },
        tax: { $sum: '$tax' },
        total: { $sum: '$total' },
      } },
      { $project: { _id: 0, salesCount: 1, subtotal: 1, tax: 1, total: 1 } },
    ]);
    return res.sendResponse('Sales summary', 200, summary || {
      salesCount: 0, subtotal: 0, tax: 0, total: 0,
    });
  }),
};

export default ReportsController;
