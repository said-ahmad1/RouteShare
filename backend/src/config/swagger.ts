import swaggerJsdoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Routeshare API',
      version: '1.0.0',
      description: 'Production API contract for rides, bookings, real-time messaging, notifications, reports, and admin support chat backed by MongoDB and Mongoose.',
    },
    servers: [{ url: '/api' }],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'accessToken',
        },
      },
    },
    security: [{ cookieAuth: [] }],
  },
  apis: ['src/modules/**/*.routes.ts'],
});
