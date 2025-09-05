import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { ContentModerator, ContentInput, ModerationResult } from './moderation/ContentModerator';
import { swaggerSpec } from './swagger/swagger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const moderator = new ContentModerator();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Error handling middleware
interface CustomError extends Error {
  status?: number;
}

const errorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    error: {
      message,
      status,
      timestamp: new Date().toISOString()
    }
  });
};

// Validation middleware
const validateContentInput = (req: Request, res: Response, next: NextFunction) => {
  const { text } = req.body;
  
  if (!text || typeof text !== 'string') {
    return res.status(400).json({
      error: {
        message: 'Text field is required and must be a string',
        status: 400,
        timestamp: new Date().toISOString()
      }
    });
  }
  
  if (text.length > 10000) {
    return res.status(400).json({
      error: {
        message: 'Text content too long (max 10,000 characters)',
        status: 400,
        timestamp: new Date().toISOString()
      }
    });
  }
  
  next();
};

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Content Moderation API Documentation'
}));

// Routes

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns the health status of the API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

/**
 * @swagger
 * /:
 *   get:
 *     summary: API documentation
 *     description: Returns basic API information and available endpoints
 *     tags: [Documentation]
 *     responses:
 *       200:
 *         description: API information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Content Moderation API',
    version: '1.0.0',
    description: 'API for moderating social media content before posting',
    documentation: '/api-docs',
    endpoints: {
      'GET /': 'API documentation',
      'GET /health': 'Health check',
      'GET /api-docs': 'Swagger documentation',
      'POST /moderate': 'Moderate content',
      'POST /moderate/batch': 'Moderate multiple content items'
    }
  });
});

/**
 * @swagger
 * /moderate:
 *   post:
 *     summary: Moderate content
 *     description: Analyze content for problematic material and return moderation results
 *     tags: [Moderation]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ContentInput'
 *           examples:
 *             clean:
 *               summary: Clean content
 *               value:
 *                 text: "Having a great day!"
 *             problematic:
 *               summary: Problematic content
 *               value:
 *                 text: "This is fucking terrible!"
 *     responses:
 *       200:
 *         description: Moderation completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.post('/moderate', validateContentInput, (req: Request, res: Response) => {
  try {
    const contentInput: ContentInput = {
      text: req.body.text,
      metadata: req.body.metadata || {}
    };

    const result: ModerationResult = moderator.moderate(contentInput);

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Moderation error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to moderate content',
        status: 500,
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * @swagger
 * /moderate/batch:
 *   post:
 *     summary: Moderate multiple content items
 *     description: Analyze multiple content items in a single request (max 100 items)
 *     tags: [Moderation]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BatchRequest'
 *           example:
 *             items:
 *               - text: "First message to moderate"
 *                 metadata:
 *                   platform: "twitter"
 *               - text: "Second message to check"
 *                 metadata:
 *                   platform: "facebook"
 *     responses:
 *       200:
 *         description: Batch moderation completed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BatchResponse'
 *       400:
 *         description: Invalid input or too many items
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
app.post('/moderate/batch', (req: Request, res: Response) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        error: {
          message: 'Items must be an array',
          status: 400,
          timestamp: new Date().toISOString()
        }
      });
    }

    if (items.length > 100) {
      return res.status(400).json({
        error: {
          message: 'Maximum 100 items per batch request',
          status: 400,
          timestamp: new Date().toISOString()
        }
      });
    }

    const results = items.map((item, index) => {
      try {
        if (!item.text || typeof item.text !== 'string') {
          return {
            index,
            error: 'Text field is required and must be a string'
          };
        }

        const contentInput: ContentInput = {
          text: item.text,
          metadata: item.metadata || {}
        };

        return {
          index,
          result: moderator.moderate(contentInput)
        };
      } catch (error) {
        return {
          index,
          error: 'Failed to moderate this item'
        };
      }
    });

    res.json({
      success: true,
      data: results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Batch moderation error:', error);
    res.status(500).json({
      error: {
        message: 'Failed to moderate batch content',
        status: 500,
        timestamp: new Date().toISOString()
      }
    });
  }
});

// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    error: {
      message: 'Endpoint not found',
      status: 404,
      timestamp: new Date().toISOString()
    }
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Content Moderation API running on port ${PORT}`);
  console.log(`📖 API Documentation: http://localhost:${PORT}`);
  console.log(`📚 Swagger Documentation: http://localhost:${PORT}/api-docs`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
});

export default app;
