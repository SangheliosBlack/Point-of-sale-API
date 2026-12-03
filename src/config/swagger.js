const responseSchema = {
  type: 'object',
  properties: {
    status: { type: 'string' },
    statusCode: { type: 'integer' },
    message: { type: 'string' },
    meta: { type: 'object' },
    timestamp: { type: 'string', format: 'date-time' },
    data: {},
  },
};

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Server Template API',
    version: '1.0.0',
    description: 'Generic API foundation with authentication, users, notifications and SMS.',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ApiResponse: responseSchema,
    },
  },
  paths: {},
};

export default swaggerSpec;
