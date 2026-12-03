import axios from 'axios';

const pointApi = axios.create({
  baseURL: process.env.MERCADO_PAGO_API_URL || 'https://api.mercadopago.com',
  timeout: 15000,
});

const getHeaders = (idempotencyKey) => ({
  Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
  ...(idempotencyKey ? { 'X-Idempotency-Key': idempotencyKey } : {}),
  'Content-Type': 'application/json',
});

const ensureConfigured = () => {
  if (!process.env.MERCADO_PAGO_ACCESS_TOKEN) {
    const error = new Error('Mercado Pago Point no está configurado.');
    error.statusCode = 503;
    throw error;
  }
};

const request = async (operation) => {
  try {
    return await operation();
  } catch (error) {
    const apiMessage = error.response?.data?.message || error.response?.data?.error;
    const message = apiMessage || 'No fue posible comunicarse con Mercado Pago Point.';
    const pointError = new Error(message);
    pointError.statusCode = error.response?.status >= 400 && error.response.status < 500
      ? error.response.status
      : 502;
    throw pointError;
  }
};

const mercadoPagoPointService = {
  createOrder: async ({ externalReference, totalAmount, idempotencyKey }) => {
    ensureConfigured();
    return request(async () => {
      const response = await pointApi.post(
        '/v1/orders',
        {
          type: 'point',
          external_reference: externalReference,
          total_amount: totalAmount,
          config: {
            point: {
              terminal_id: process.env.MERCADO_PAGO_POINT_TERMINAL_ID,
              print_on_terminal: process.env.MERCADO_PAGO_POINT_PRINT_ON_TERMINAL !== 'false',
            },
          },
        },
        { headers: getHeaders(idempotencyKey) },
      );
      return response.data;
    });
  },

  getOrder: async (pointOrderId) => {
    ensureConfigured();
    return request(async () => {
      const response = await pointApi.get(
        `/v1/orders/${encodeURIComponent(pointOrderId)}`,
        { headers: getHeaders() },
      );
      return response.data;
    });
  },

  cancelOrder: async (pointOrderId) => {
    ensureConfigured();
    return request(async () => {
      const response = await pointApi.delete(
        `/v1/orders/${encodeURIComponent(pointOrderId)}`,
        { headers: getHeaders() },
      );
      return response.data;
    });
  },

  simulateStatus: async (pointOrderId, status) => {
    ensureConfigured();
    return request(async () => {
      const response = await pointApi.post(
        `/v1/orders/${encodeURIComponent(pointOrderId)}/test`,
        { status },
        { headers: getHeaders() },
      );
      return response.data;
    });
  },
};

export default mercadoPagoPointService;
