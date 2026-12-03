import Table from '../models/table.js';
import TableZone from '../models/tableZone.js';
import catchAsync from '../utils/catchAsync.js';

const toTablePayload = (body) => ({
  ...body,
  ...(Object.prototype.hasOwnProperty.call(body, 'zoneId')
    ? { zone: body.zoneId || null }
    : {}),
});

const TableManagementController = {
  listZones: catchAsync(async (_req, res) => {
    const zones = await TableZone.find({ active: true }).sort({ name: 1 });
    return res.sendResponse('List of table zones', 200, zones);
  }),

  createZone: catchAsync(async (req, res) => {
    const zone = await TableZone.create(req.body);
    return res.sendResponse('Table zone created', 201, zone);
  }),

  updateZone: catchAsync(async (req, res) => {
    const zone = await TableZone.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!zone) return res.sendResponse('Table zone not found', 404);
    return res.sendResponse('Table zone updated', 200, zone);
  }),

  deleteZone: catchAsync(async (req, res) => {
    await TableZone.findByIdAndUpdate(req.params.id, { active: false });
    await Table.updateMany({ zone: req.params.id }, { $set: { zone: null } });
    return res.sendResponse('Table zone deleted', 200, { ok: true });
  }),

  listTables: catchAsync(async (_req, res) => {
    const tables = await Table.find({ active: true })
      .populate('zone')
      .sort({ name: 1 });
    return res.sendResponse('List of tables', 200, tables);
  }),

  createTable: catchAsync(async (req, res) => {
    const table = await Table.create(toTablePayload(req.body));
    await table.populate('zone');
    return res.sendResponse('Table created', 201, table);
  }),

  updateTable: catchAsync(async (req, res) => {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      toTablePayload(req.body),
      { new: true, runValidators: true },
    ).populate('zone');
    if (!table) return res.sendResponse('Table not found', 404);
    return res.sendResponse('Table updated', 200, table);
  }),

  deleteTable: catchAsync(async (req, res) => {
    await Table.findByIdAndUpdate(req.params.id, { active: false });
    return res.sendResponse('Table deleted', 200, { ok: true });
  }),
};

export default TableManagementController;
