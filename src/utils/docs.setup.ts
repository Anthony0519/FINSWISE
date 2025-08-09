import swaggerJSDoc from "swagger-jsdoc";
import path from "path";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "FinWise backend apis",
    version: "1.0.0",
    description: "A comprehensive API for managing personal finances, including transaction tracking, budgeting, goals, and notifications.",
    license: {
      name: "Licensed Under MIT",
      url: "https://spdx.org/licenses/MIT.html",
    },
    contact: {
      name: "FinWise Finance",
      url: "https://finwise-finance.com/",
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
    {
        url: "https://finwise-finance.com",
        description: 'Main Production server',
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
};

const options = {
    swaggerDefinition,
    apis: [
      path.join(__dirname, '../routes/*.ts'),
      path.join(__dirname, '../docs/*.ts')
    ],
  };

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
