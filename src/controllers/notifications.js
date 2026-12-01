import catchAsync from "../utils/catchAsync.js";

import  {User}  from "../models/index.js";

import NotificationService from '../services/firebaseCloudMessagingService.js';

var NotificationsController = {

  sendParticularNotification: catchAsync(async (req,res,next)=>{

    try {

      var mensaje = req.body;

      const fcmToken = req.user.fcmToken;

      if(!fcmToken){

        return res.sendResponse('User does not have an FCM token', 400);

      }

      mensaje.tokenId = fcmToken;

      const fcmService = await NotificationService.sendPushToOneUser(mensaje);

      return res.sendResponse('Notification sent successfully', 200, { message_id: fcmService });

    } catch (error) {

      console.log(error);

      return next(error);

    }

  }),
  updateFcmToken: catchAsync(async (req,res,next)=>{

    try {

      const {fcmToken} = req.body;

      const userUpdate = await User.findByIdAndUpdate(
        req.user.id,
        { fcmToken: fcmToken },
        { new: true }
      );

      return res.sendResponse('Update FCM token successfully', 200, userUpdate);
    } catch (error) {
      return next(error);

    }

  }),


};

export default NotificationsController;