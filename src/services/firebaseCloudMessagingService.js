import admin from 'firebase-admin';
class NotificationService {
  getMessaging() {
    if (admin.apps.length === 0) {
      if (!process.env.FIREBASE_KEY_B64) {
        throw new Error('Firebase Admin is not configured');
      }

      const serviceAccount = JSON.parse(
        Buffer.from(process.env.FIREBASE_KEY_B64, 'base64').toString('utf-8')
      );
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    }

    return admin.messaging();
  }

  async sendPushToOneUser(mensaje) {

    if (!mensaje.tokenId) {
      throw new Error('Token ID is required');
    }

    const message = {
      token: mensaje.tokenId,
      notification: {
        title: mensaje.title,
        body: mensaje.message,
      },
      android: {
        ttl: 2419200,
        priority: 'high',
        notification: {
          channel_id: 'general_id',
          sound: 'default',
        },
      },
    };

    return this.sendMessage(message);
  }

  async sendMessage(message) {

    try {

      const response = await this.getMessaging().send(message);

      console.log('✅ Message sent:', response);

      return response;

    } catch (error) {

      console.error('❌ Error sending message:', error);

      throw error;

    }

  }

}

export default new NotificationService();
