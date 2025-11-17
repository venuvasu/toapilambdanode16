# Todo API Lambda (Node.js 16)

A production-ready, serverless Todo API built with AWS Lambda and Node.js 16. This project demonstrates modern serverless architecture with comprehensive testing, security best practices, and automated deployment.

## Features

- **CRUD Operations**: Create, read, update, and delete todos
- **Input Validation**: Comprehensive validation with proper error handling
- **CORS Support**: Cross-origin resource sharing enabled
- **Unit Tests**: 100% test coverage with Jest
- **Security**: ESLint security rules and best practices
- **Deployment**: Automated deployment with AWS SAM
- **Production Ready**: Logging, monitoring, and error handling

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/todos` | Get all todos |
| GET | `/todos/{id}` | Get a specific todo |
| POST | `/todos` | Create a new todo |
| PUT | `/todos/{id}` | Update a todo |
| DELETE | `/todos/{id}` | Delete a todo |

## Quick Start

### Prerequisites

- Node.js 16 or higher
- AWS CLI configured
- AWS SAM CLI installed

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd todoapilambdanode16

# Install dependencies
npm install
```

### Development

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Build project
npm run build
```

### Local Testing

```bash
# Start local API
npm run local

# The API will be available at http://localhost:3000
```

### Deployment

```bash
# Deploy to development
./scripts/deploy.sh dev

# Deploy to staging
./scripts/deploy.sh staging

# Deploy to production
./scripts/deploy.sh prod
```

## API Usage Examples

### Create a Todo

```bash
curl -X POST https://your-api-url/dev/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn AWS Lambda"}'
```

### Get All Todos

```bash
curl https://your-api-url/dev/todos
```

### Update a Todo

```bash
curl -X PUT https://your-api-url/dev/todos/{id} \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated title", "completed": true}'
```

### Delete a Todo

```bash
curl -X DELETE https://your-api-url/dev/todos/{id}
```

## Project Structure

```
todoapilambdanode16/
├── src/
│   └── index.js          # Lambda function handler
├── tests/
│   └── index.test.js     # Unit tests
├── scripts/
│   └── deploy.sh         # Deployment script
├── docs/
│   └── SECURITY.md       # Security documentation
├── template.yaml         # SAM template
├── package.json          # Dependencies and scripts
├── .eslintrc.js         # ESLint configuration
└── README.md            # This file
```

## Testing

The project includes comprehensive unit tests covering:

- All CRUD operations
- Input validation
- Error handling
- CORS functionality
- Edge cases

Run tests with:

```bash
npm test
```

## Security

This project implements several security best practices:

- Input validation and sanitization
- Proper error handling without information leakage
- CORS configuration
- ESLint security rules
- Dependency vulnerability scanning

See [SECURITY.md](docs/SECURITY.md) for detailed security information.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | production |
| STAGE | Deployment stage | dev |

## Monitoring and Logging

- CloudWatch logs automatically configured
- Structured error logging
- Performance monitoring with Lambda metrics
- Custom metrics can be added using CloudWatch SDK

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │───▶│  Lambda Function │───▶│   CloudWatch    │
│                 │    │                 │    │     Logs        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│      CORS       │    │   In-Memory     │
│   Configuration │    │    Storage      │
└─────────────────┘    └─────────────────┘
```

## Performance Considerations

- Cold start optimization with minimal dependencies
- Efficient memory usage (256MB default)
- 30-second timeout for complex operations
- In-memory storage for demo (consider DynamoDB for production)

## Future Enhancements

- [ ] DynamoDB integration for persistent storage
- [ ] Authentication and authorization
- [ ] Rate limiting
- [ ] Caching with ElastiCache
- [ ] API versioning
- [ ] Swagger/OpenAPI documentation
- [ ] Integration tests
- [ ] CI/CD pipeline
