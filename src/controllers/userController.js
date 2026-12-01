import User from '../models/user.js';
import catchAsync from "../utils/catchAsync.js";
import RouteLinks from '../constants/links.js';

var UserController = {
  createUser: catchAsync(async (req, res, next) => {
    const { email, phone } = req.body;
    const [existingEmail, existingPhone] = await Promise.all([
      User.findOne({ email: email.toLowerCase() }),
      User.findOne({ phone }),
    ]);
    if (existingEmail) return res.sendResponse('Este correo electrónico ya está registrado', 409);
    if (existingPhone) return res.sendResponse('Este número telefónico ya está registrado', 409);

    const user = await User.create({
      ...req.body,
      email: email.toLowerCase(),
      online: false,
    });
    return res.sendResponse('Usuario creado', 201, user);
  }),
  
  getAllUsers: catchAsync(async (req, res, next) => {

    const users = await User.find();

    return res.sendResponse('List of users', 200, users);

  }),
  getUserById: catchAsync(async (req, res, next) => {

    const user = await User.findById(req.params.id);

    if(!user){

      return res.sendResponse('User not found', 404);

    }

    return res.sendResponse('User by id', 200, user);

  }),
  updateUser: catchAsync(async (req, res, next) => {

    const user = await User.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });

    if(!user){

      return res.sendResponse('User not found', 404);

    }

    return res.sendResponse('User updated', 200, user);

  }),
  deleteUser: catchAsync(async (req, res, next) => {

    const user = await User.findByIdAndDelete(req.params.id);

    if(!user){

      return res.sendResponse('User not found', 404);

    }

    return res.sendResponse('User deleted', 200, { ok: true });

  })
  
}

export default UserController;