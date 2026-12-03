import Client from '../models/client.js';
import catchAsync from '../utils/catchAsync.js';

const createCustomerCode = async () => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    if (!(await Client.exists({ customerCode: code }))) return code;
  }

  const error = new Error('No fue posible generar un código único para el cliente.');
  error.statusCode = 503;
  throw error;
};

const ClientController = {
  getAllClients: catchAsync(async (req, res) => {
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const search = req.query.search?.trim();
    const filter = { active: { $ne: false } };

    if (search) {
      const expression = new RegExp(search, 'i');
      filter.$or = [
        { nombre: expression },
        { numero: expression },
        { correo: expression },
        { customerCode: expression },
      ];
    }

    const sortField = ['nombre', 'createdAt', 'loyaltyPoints'].includes(req.query.sortBy)
      ? req.query.sortBy
      : 'createdAt';
    const sortDirection = req.query.sortOrder === 'asc' ? 1 : -1;
    const [clients, totalDocuments] = await Promise.all([
      Client.find(filter)
        .sort({ [sortField]: sortDirection })
        .skip((page - 1) * limit)
        .limit(limit),
      Client.countDocuments(filter),
    ]);

    return res.sendResponse('List of clients', 200, clients, {
      page,
      limit,
      totalDocuments,
      totalPages: Math.ceil(totalDocuments / limit),
    });
  }),

  getClientById: catchAsync(async (req, res) => {
    const client = await Client.findOne({
      _id: req.params.id,
      active: { $ne: false },
    });

    if (!client) {
      return res.sendResponse('Client not found', 404);
    }

    return res.sendResponse('Client by id', 200, client);
  }),

  createClient: catchAsync(async (req, res) => {
    const client = await Client.create({
      ...req.body,
      nombre: req.body.nombre || req.body.full_name,
      numero: req.body.numero || req.body.phone,
      dom_1: req.body.dom_1 || req.body.address,
      contacto: req.body.contacto || req.body.references,
      correo: req.body.correo || req.body.email,
      customerCode: await createCustomerCode(),
    });
    return res.sendResponse('Client created', 201, { client });
  }),

  updateClient: catchAsync(async (req, res) => {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, active: { $ne: false } },
      req.body,
      { new: true, runValidators: true },
    );

    if (!client) {
      return res.sendResponse('Client not found', 404);
    }

    return res.sendResponse('Client updated', 200, client);
  }),

  deleteClient: catchAsync(async (req, res) => {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, active: { $ne: false } },
      { active: false },
      { new: true },
    );

    if (!client) {
      return res.sendResponse('Client not found', 404);
    }

    return res.sendResponse('Client deactivated', 200, { ok: true });
  }),

  getClientOrders: catchAsync(async (req, res) => {
    const client = await Client.findOne({
      _id: req.params.id,
      active: { $ne: false },
    });
    if (!client) return res.sendResponse('Client not found', 404);

    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 100);
    const Order = (await import('../models/order.js')).default;
    const paidFilter = { customer: client._id, paymentStatus: 'PAID' };
    const [orders, totalDocuments, [paidSummary]] = await Promise.all([
      Order.find({ customer: client._id })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments({ customer: client._id }),
      Order.aggregate([
        { $match: paidFilter },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: '$total' },
          },
        },
      ]),
    ]);

    return res.sendResponse('Client orders', 200, orders, {
      page,
      limit,
      totalDocuments,
      totalPages: Math.ceil(totalDocuments / limit),
      totalOrders: paidSummary?.totalOrders || 0,
      totalSpent: paidSummary?.totalSpent || 0,
    });
  }),
};

export default ClientController;
