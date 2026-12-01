import mongoose from 'mongoose';

import logger from '../helpers/logger.js';
import AppError from '../utils/appError.js';

const dbConnection = async()=>{

    try {
        if (!process.env.DB_ATLAS) {
          throw new Error('DB_ATLAS is not configured');
        }

        await mongoose.connect(process.env.DB_ATLAS, {
          serverSelectionTimeoutMS: 10000,
        });

        const message = 'Database connection established';
        const connectionInfo = {
          database: mongoose.connection.name,
          host: mongoose.connection.host,
        };

        logger.info(message, connectionInfo);
        console.log(`[database] ${message}`);

    } catch (error) {

      logger.error('Database connection failed', {
        error: error.message,
      });
      console.error('[database] Database connection failed:', error.message);

      throw new AppError(500, 'Database error - Contact the Admin');

    }

}

export default dbConnection;