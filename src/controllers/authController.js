import jwthelper from "../helpers/jwt.js";
import { User} from "../models/index.js";

import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/appError.js';
import authConfig from '../config/jwtConfig.js';
import passport from "passport";
import jwt from 'jsonwebtoken';

import ApiKey from '../models/apiKey.js';

import crypto from 'crypto';

import RefreshToken  from "../models/refreshToken.js";
import UploadService from "../services/azureUploadService.js";

import {UAParser} from 'ua-parser-js';
import { create } from "domain";
import { extname } from "path";

const MAX_SESSIONS = 5;

const serializeUser = (user) => {
  const data = user.toJSON();
  delete data.privileges;
  delete data.privileges_menu;
  data.permissions = (user.permissions || []).map((permission) => {
    if (permission && typeof permission === 'object' && permission.key) {
      return permission.key;
    }
    return permission.toString();
  });
  return data;
};

const AuthController = {
  createApiKey: catchAsync(async (req, res, next) => {
    
    try {

      let apiKey;
      let exists = true;
          
      while (exists) {
        apiKey = crypto.randomBytes(32).toString('hex');
        exists = await ApiKey.findOne({ apiKey });
      }
      
      const newKey = await ApiKey.create({
        userId: req.user.id,
        apiKey,
        name: req.body.name || 'Default'
      });

      return res.sendResponse('API Key creada', 201, { apiKey: newKey.apiKey });


    } catch (error) {

      return next(
        new AppError(
          500,
          'An error occurred while creating the API key.',
          'APP_00',
          'data',
          [{ message: error.message }]
        )
      );
    }

  }),
  getCurrentUser: catchAsync(async (req, res, next) => {

    const userId = req.user.id;

    try {

      const user = await User.findById(userId).populate('permissions', 'key');

      if (!user) {

        return res.sendResponse('User not found', 404);

      }
          
      return res.sendResponse('User retrieved successfully', 200, serializeUser(user));

    }catch (error) {

      return next(
        new AppError(
          500,
          'An error occurred in this operation.',
          'APP_00',
          'data',
          [{ message: error.message }]
        )
      );
    }

  }),
  updateCurrentUser: catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.sendResponse('User not found', 404);

    const { name, apellidos, phone, email } = req.body;
    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
      if (existing) return res.sendResponse('Este correo electrónico ya está registrado', 409);
      user.email = normalizedEmail;
    }
    if (phone !== undefined) {
      const existing = await User.findOne({ phone, _id: { $ne: user._id } });
      if (existing) return res.sendResponse('Este numero telefonico ya está registrado', 409);
      user.phone = phone;
    }
    if (name !== undefined) user.name = name.trim();
    if (apellidos !== undefined) user.apellidos = apellidos.trim();

    try {
      await user.save();
    } catch (error) {
      if (error?.code === 11000) return res.sendResponse('El correo o teléfono ya está registrado', 409);
      throw error;
    }
    return res.sendResponse('Profile updated successfully', 200, serializeUser(user));
  }),
  updateCurrentPassword: catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.sendResponse('User not found', 404);

    if (!(await user.validatePassword(req.body.currentPassword))) {
      return res.sendResponse('Current password is incorrect', 401);
    }

    user.password = req.body.newPassword;
    await user.save();
    return res.sendResponse('Password updated successfully', 200);
  }),
  uploadCurrentAvatar: catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.sendResponse('User not found', 404);
    if (!req.file) return res.sendResponse('You must upload an avatar', 400);

    const extension = extname(req.file.originalname).toLowerCase();
    const blobName = `avatars/${user.id}-${crypto.randomUUID()}${extension}`;
    const avatarUrl = await UploadService.uploadBuffer(
      req.file.buffer,
      blobName,
      req.file.mimetype
    );
    const previousAvatar = user.avatarUrl;
    user.avatarUrl = avatarUrl;
    try {
      await user.save();
    } catch (error) {
      await UploadService.deleteFile(avatarUrl).catch(() => {});
      throw error;
    }
    if (previousAvatar) await UploadService.deleteFile(previousAvatar).catch(() => {});
    return res.sendResponse('Avatar uploaded successfully', 200, { avatarUrl });
  }),
  deleteCurrentAvatar: catchAsync(async (req, res, next) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.sendResponse('User not found', 404);
    if (!user.avatarUrl) return res.sendResponse('Avatar not found', 404);

    await UploadService.deleteFile(user.avatarUrl);
    user.avatarUrl = undefined;
    await user.save();
    return res.sendResponse('Avatar deleted successfully', 200);
  }),
  crearUsuario: catchAsync(async (req, res, next) => {

    const { email, password,phone} = req.body;

    try {
      const existEmail = await User.findOne({ email: email.toLowerCase() });
      const existPhone = await User.findOne({ phone: phone})

      if (existEmail) {
        return res.sendResponse('Este correo electrónico ya está registrado', 400);
      }

      if(existPhone){
        return res.sendResponse('Este numero telefonico ya está registrado', 400);
      }

      const user = new User(req.body);
      const str = req.body.name.toLowerCase();
      const arr = str.split(" ");

      for (var i = 0; i < arr.length; i++) {
        arr[i] = arr[i].charAt(0).toUpperCase() + arr[i].slice(1);
      }

      const newName = arr.join(" ");

      user.name = newName;
      user.email = email.toLowerCase();
      user.phone = phone;
      user.role = "user"
      user.permissions = [];

      await user.save();

      const accessToken = await jwthelper.generarJWT(user.id);

      return res.sendResponse('Usuario creado con éxito', 201, { user, accessToken });

    } catch (error) {
      console.log(error);

      return next(
        new AppError(
          500,
          'An error occurred in this operation.',
          'APP_00',
          'data',
          [{ message: error.message }]
        )
      );
    }
  }),
  login: catchAsync(async (req, res,next) => {

    passport.authenticate(
      'login',
      { session: false },
      async(err,user,_info)=>{

        try {

          if (err || !user || user === false) {

            console.log(err);

            return res.sendResponse(
              'Invalid credentials. Please check your email and password and try again.',
              401,
            );

          }

          req.login(user,{session: false}, async(error)=>{
            
            if(error) return next(error);

            const familyId  = crypto.randomUUID();

            const accessToken = await jwthelper.generarJWT(user.id,familyId);

            const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress || req.ip;

            const userAgent = req.headers['user-agent'] || 'unknown';

            const parser = new UAParser(userAgent);
            const os = parser.getOS().name || 'Unknown OS';
            const browser = parser.getBrowser().name || 'Unknown Browser';
            const deviceType = parser.getDevice().type || 'desktop';

            const device = `${os} - ${browser}`;
            const deviceRaw = userAgent;

            const activeSessions = await RefreshToken.find(
              {
                userId:user.id,
                revoked :false,
                expiresAt : {$gt:new Date()}
              },
            ).sort({creteAt:1});

            if (activeSessions.length >= MAX_SESSIONS) {

              const oldestSession = activeSessions[0];
            
              oldestSession.revoked = true;

              await oldestSession.save();

            }

            const refreshToken = await jwthelper.generarRefreshToken(
              user.id,
              { device, deviceRaw, deviceType },
              ip,
              familyId
            );

            const responseUser = await User.findById(user.id).populate('permissions', 'key');

            return res.sendResponse('Login successful', 200, {
              accessToken,
              refreshToken,
              user: serializeUser(responseUser),
            });

          })

        } catch (error) {
          return next(error);
        }
      }
    )(req,res,next);

  }),
  logout: catchAsync(async (req, res, next) => {

    const { refreshToken } = req.body;

    if(!refreshToken){
      return res.sendResponse('Refresh token required', 401);
    }

    const decoded = jwt.verify(refreshToken,process.env.JWT_REFRESH_SECRET);
    
    const { jti } = decoded;

    const tokenHash = crypto.createHash('sha256').update(jti).digest('hex');

    console.log(tokenHash);

    const tokenDoc = await RefreshToken.findOne({ tokenHash });

    console.log(tokenDoc);

    if (!tokenDoc) {
      return res.sendResponse('Invalid refresh token', 401);
    }

    if (tokenDoc.revoked) {

      await RefreshToken.updateMany(
        {familyId : tokenDoc.familyId},
        {revoked: true}
      );

      return res.sendResponse('Refresh token revoked', 401);

    }

    const now = new Date();

    if (tokenDoc.expiresAt < now) {
      return res.sendResponse('Refresh token expired', 401);
    }

    await RefreshToken.updateOne(
      {tokenHash},
      {revoked : true}
    );

    return res.sendResponse('Logout session successfully', 200);

  }),
  
  refreshToken: catchAsync(async (req, res, next) => {

    const { refreshToken } = req.body;

    if(!refreshToken){
      return res.sendResponse('Refresh token required', 401);
    }

    const decoded = jwt.verify(refreshToken,process.env.JWT_REFRESH_SECRET);

    const { jti, sub:userId} = decoded;

    const tokenHash = crypto.createHash('sha256').update(jti).digest('hex');

    const tokenDoc = await RefreshToken.findOne({ tokenHash });

    if (!tokenDoc) {
      return res.sendResponse('Invalid refresh token', 401);
    }

    if (tokenDoc.revoked) {

      await RefreshToken.updateMany(
        {familyId : tokenDoc.familyId},
        {revoked: true}
      );

      return res.sendResponse('Refresh token revoked', 401);

    }

    const now = new Date();

    if (tokenDoc.expiresAt < now) {
      return res.sendResponse('Refresh token expired', 401);
    }

    const user = await User.findById(tokenDoc.userId);

    if (!user) {
      
      return res.sendResponse('User not found', 401);

    }

    const newJti = crypto.randomUUID();

    const payload = {
      sub: user.id,
      jti: newJti,
      type: 'refresh'
    };

    const newRefreshToken = jwt.sign(
      payload, 
      process.env.JWT_REFRESH_SECRET, {
      expiresIn: '30d',
      issuer: process.env.JWT_ISSUER,
      audience: JSON.parse(process.env.JWT_AUDIENCE),
    })


    const newTokenHash = crypto.createHash("sha256").update(newJti).digest("hex");

    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress || req.ip;

    const userAgent = req.headers['user-agent'] || 'unknown';

    const parser = new UAParser(userAgent);
    const os = parser.getOS().name || 'Unknown OS';
    const browser = parser.getBrowser().name || 'Unknown Browser';
    const deviceType = parser.getDevice().type || 'desktop';

    const device = `${os} - ${browser}`;
    const deviceRaw = userAgent;

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);

    const newRefreshDoc = await RefreshToken.create({
      userId, 
      tokenHash: newTokenHash,
      familyId: tokenDoc.familyId,
      expiresAt,
      device: device,
      deviceRaw: deviceRaw,
      deviceType: deviceType,
      ip
    });
    

    tokenDoc.revoked = true;
    tokenDoc.replacedByToken = newRefreshDoc.id;

    await tokenDoc.save();

    const accessToken = await jwthelper.generarJWT(user.id,tokenDoc.familyId);

    return res.sendResponse('Refresh token generated successfully', 200, {
      accessToken,
      refreshToken: newRefreshToken,
    });

  })
};

export function   restrictTo(...roles)  {     return (req, res, next) => {
    //roles is an array of strings
    const userRoles = req.user.roles.map((role) => {
      return role.dataValues.code;
    });

    if (!roles.some((r) => userRoles.includes(r))) {
      return next(
        new AppError(
          403,
          'El rol no cuenta con permisos para realizar esta acción',
          'rol'
        )
      );
    }
    next();
  };   }

export default AuthController;