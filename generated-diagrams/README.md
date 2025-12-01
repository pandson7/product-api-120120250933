# Product API AWS Architecture Diagrams

This directory contains AWS architecture diagrams generated for the Product API system based on the technical design specifications.

## Generated Diagrams

### 1. Product API Architecture (`product-api-architecture.png`)
- **Purpose**: High-level overview of the system architecture
- **Components**:
  - Client Applications (web/mobile)
  - API Gateway with REST endpoints
  - Lambda Functions (5 functions for CRUD operations)
  - DynamoDB table with Global Secondary Indexes
- **Flow**: Left-to-right showing request flow from clients through API Gateway to Lambda functions and DynamoDB

### 2. Product API Data Flow (`product-api-dataflow.png`)
- **Purpose**: Detailed view of data flow and API endpoints
- **Components**:
  - Separate web and mobile clients
  - API Gateway with specific endpoint mappings
  - Individual Lambda functions with their specific purposes
  - DynamoDB table with GSI indexes for category and brand filtering
- **Flow**: Top-to-bottom showing the complete request/response cycle

### 3. Product API Deployment & Monitoring (`product-api-deployment.png`)
- **Purpose**: Infrastructure deployment and operational aspects
- **Components**:
  - AWS CDK for Infrastructure as Code
  - Core services (API Gateway, Lambda, DynamoDB)
  - CloudWatch Logs and Metrics for monitoring
  - IAM roles for security
- **Flow**: Left-to-right showing deployment and operational relationships

## Architecture Highlights

### Serverless Design
- **API Gateway**: Handles REST API endpoints with request validation and CORS
- **Lambda Functions**: Serverless compute for business logic (Node.js 18.x)
- **DynamoDB**: NoSQL database with on-demand billing for cost optimization

### Key Features
- **Scalability**: Serverless architecture automatically scales with demand
- **Cost Optimization**: On-demand billing for DynamoDB and pay-per-request Lambda
- **Performance**: Global Secondary Indexes for efficient filtering by category and brand
- **Monitoring**: Comprehensive logging and metrics via CloudWatch
- **Security**: IAM roles with least-privilege access

### API Endpoints
- `GET /products` - List products with optional filtering
- `GET /products/{id}` - Retrieve specific product
- `POST /products` - Create new product
- `PUT /products/{id}` - Update existing product
- `DELETE /products/{id}` - Delete product

### Data Model
- **Primary Key**: productId (UUID)
- **Attributes**: name, category, brand, attributes (flexible JSON), timestamps
- **Indexes**: category-index and brand-index for efficient queries

## Deployment
The system uses AWS CDK for Infrastructure as Code, enabling:
- Consistent deployments across environments
- Version-controlled infrastructure
- Automated sample data population
- Environment-specific configurations

## Monitoring
- CloudWatch Logs for function execution and API access logs
- CloudWatch Metrics for performance monitoring
- Custom business metrics tracking
- Error handling and alerting capabilities
