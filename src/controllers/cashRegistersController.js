import CashRegister from '../models/cashRegister.js';
import catchAsync from '../utils/catchAsync.js';

const CashRegistersController = {
  current: catchAsync(async (req, res) => {
    const register = await CashRegister.findOne({ status: 'open' })
      .populate('openedBy', 'name email')
      .populate('movements.user', 'name email');
    return res.sendResponse('Current cash register', 200, register);
  }),

  open: catchAsync(async (req, res) => {
    const existing = await CashRegister.findOne({ status: 'open' });
    if (existing) return res.sendResponse('There is already an open cash register', 409, existing);
    const register = await CashRegister.create({
      openingAmount: req.body.openingAmount,
      openedBy: req.user.id,
    });
    return res.sendResponse('Cash register opened', 201, register);
  }),

  addMovement: catchAsync(async (req, res) => {
    const register = await CashRegister.findOne({ _id: req.params.id, status: 'open' });
    if (!register) return res.sendResponse('Open cash register not found', 404);
    register.movements.push({ ...req.body, user: req.user.id });
    await register.save();
    return res.sendResponse('Cash movement registered', 201, register);
  }),

  close: catchAsync(async (req, res) => {
    const register = await CashRegister.findOneAndUpdate(
      { _id: req.params.id, status: 'open' },
      {
        status: 'closed',
        closingAmount: req.body.closingAmount,
        closedBy: req.user.id,
        closedAt: new Date(),
      },
      { new: true },
    );
    if (!register) return res.sendResponse('Open cash register not found', 404);
    return res.sendResponse('Cash register closed', 200, register);
  }),
};

export default CashRegistersController;
