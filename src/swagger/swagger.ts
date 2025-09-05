import swaggerJSDoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Content Moderation API',
    version: '1.0.0',
    description: 'API for moderating social media content before posting',
    contact: {
      name: 'API Support',
      email: 'support@example.com'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server'
    }
  ],
  components: {
    schemas: {
      ContentInput: {
        type: 'object',
        required: ['text'],
        properties: {
          text: {
            type: 'string',
            description: 'Content to moderate',
            example: 'This is a sample message to moderate'
          },
          metadata: {
            type: 'object',
            properties: {
              platform: {
                type: 'string',
                description: 'Social media platform',
                example: 'twitter'
              },
              userId: {
                type: 'string',
                description: 'User identifier',
                example: 'user123'
              },
              timestamp: {
                type: 'string',
                format: 'date-time',
                description: 'Content timestamp',
                example: '2023-08-15T10:30:00Z'
              }
            }
          }
        }
      },
      ModerationResult: {
        type: 'object',
        properties: {
          isProblematic: {
            type: 'boolean',
            description: 'Whether content should be flagged'
          },
          confidence: {
            type: 'number',
            minimum: 0,
            maximum: 1,
            description: 'Confidence score (0-1)'
          },
          reasons: {
            type: 'array',
            items: {
              type: 'string'
            },
            description: 'Reasons for flagging'
          },
          severity: {
            type: 'string',
            enum: ['low', 'medium', 'high'],
            description: 'Risk severity level'
          },
          categories: {
            type: 'array',
            items: {
              type: 'string'
            },
            description: 'Violation categories detected'
          }
        }
      },
      SuccessResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          data: {
            $ref: '#/components/schemas/ModerationResult'
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      BatchRequest: {
        type: 'object',
        required: ['items'],
        properties: {
          items: {
            type: 'array',
            maxItems: 100,
            items: {
              $ref: '#/components/schemas/ContentInput'
            },
            description: 'Array of content items to moderate (max 100)'
          }
        }
      },
      BatchResponse: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          data: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                index: {
                  type: 'number',
                  description: 'Item index in the batch'
                },
                result: {
                  $ref: '#/components/schemas/ModerationResult'
                },
                error: {
                  type: 'string',
                  description: 'Error message if processing failed'
                }
              }
            }
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          }
        }
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                description: 'Error message'
              },
              status: {
                type: 'number',
                description: 'HTTP status code'
              },
              timestamp: {
                type: 'string',
                format: 'date-time'
              }
            }
          }
        }
      },
      HealthResponse: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            example: 'healthy'
          },
          timestamp: {
            type: 'string',
            format: 'date-time'
          },
          version: {
            type: 'string',
            example: '1.0.0'
          }
        }
      }
    }
  }
};

const options = {
  definition: swaggerDefinition,
  apis: ['./src/index.ts'], // Path to the API files
};

export const swaggerSpec = swaggerJSDoc(options);
