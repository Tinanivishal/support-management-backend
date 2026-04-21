const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Support Ticketing System API',
      version: '1.0.0',
      description: 'A comprehensive API for managing support tickets, users, and analytics',
      contact: {
        name: 'Support Team',
        email: 'support@company.com'
      }
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production' 
          ? 'https://your-production-url.com' 
          : `http://localhost:${process.env.PORT || 5000}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT authentication token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              description: 'User full name',
              maxLength: 50,
              example: 'John Doe'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john.doe@company.com'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'User password (min 6 characters)',
              example: 'password123'
            },
            role: {
              type: 'string',
              enum: ['admin', 'agent', 'viewer'],
              default: 'agent',
              description: 'User role in the system',
              example: 'agent'
            },
            avatar: {
              type: 'string',
              description: 'URL to user avatar image',
              example: ''
            },
            preferences: {
              type: 'object',
              properties: {
                emailNotifications: { type: 'boolean', default: true },
                slackNotifications: { type: 'boolean', default: false },
                teamsNotifications: { type: 'boolean', default: false },
                dailyDigest: { type: 'boolean', default: true },
                language: { type: 'string', default: 'en' }
              }
            },
            isActive: {
              type: 'boolean',
              default: true,
              description: 'Whether the user account is active'
            },
            lastLogin: {
              type: 'string',
              format: 'date-time',
              description: 'Last login timestamp'
            }
          }
        },
        Ticket: {
          type: 'object',
          required: ['title', 'description', 'priority'],
          properties: {
            title: {
              type: 'string',
              description: 'Ticket title',
              example: 'Login issue reported by user'
            },
            description: {
              type: 'string',
              description: 'Detailed description of the issue',
              example: 'User cannot login to the system using their credentials'
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high', 'critical'],
              description: 'Ticket priority level',
              example: 'high'
            },
            status: {
              type: 'string',
              enum: ['open', 'in-progress', 'resolved', 'closed'],
              default: 'open',
              description: 'Current ticket status'
            },
            category: {
              type: 'string',
              description: 'Ticket category',
              example: 'Technical Support'
            },
            assignedTo: {
              type: 'string',
              description: 'ID of the agent assigned to this ticket'
            },
            createdBy: {
              type: 'string',
              description: 'ID of the user who created the ticket'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Validation failed'
            },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string' },
                  message: { type: 'string' }
                }
              }
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              description: 'Success message',
              example: 'Operation completed successfully'
            },
            data: {
              type: 'object',
              description: 'Response data'
            }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./src/routes/*.js', './src/controllers/*.js']
};

const specs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  specs
};
