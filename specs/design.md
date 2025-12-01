# Technical Design Document

## Architecture Overview

The Product API system follows a serverless architecture pattern using AWS services to provide a scalable and cost-effective solution for managing product specifications.

### High-Level Architecture

```
Client Applications
        ↓
    API Gateway
        ↓
   Lambda Functions
        ↓
     DynamoDB
```

## Component Design

### 1. API Gateway
- **Purpose**: Expose RESTful endpoints for product operations
- **Endpoints**:
  - `GET /products` - List all products with optional filtering
  - `GET /products/{id}` - Retrieve specific product
  - `POST /products` - Create new product
  - `PUT /products/{id}` - Update existing product
  - `DELETE /products/{id}` - Delete product
- **Features**: Request validation, CORS support, throttling

### 2. Lambda Functions
- **Runtime**: Node.js 18.x
- **Functions**:
  - `listProducts` - Handle GET /products with filtering
  - `getProduct` - Handle GET /products/{id}
  - `createProduct` - Handle POST /products
  - `updateProduct` - Handle PUT /products/{id}
  - `deleteProduct` - Handle DELETE /products/{id}
- **Configuration**: 
  - Memory: 256 MB
  - Timeout: 30 seconds
  - Environment variables for DynamoDB table name

### 3. DynamoDB Table
- **Table Name**: `ProductSpecifications`
- **Primary Key**: `productId` (String)
- **Attributes**:
  - `productId` - Unique identifier (UUID)
  - `name` - Product name (String)
  - `category` - Product category (String)
  - `brand` - Product brand (String)
  - `attributes` - Flexible JSON object for additional specifications
  - `createdAt` - Timestamp (ISO string)
  - `updatedAt` - Timestamp (ISO string)
- **Indexes**:
  - GSI: `category-index` on category attribute
  - GSI: `brand-index` on brand attribute
- **Billing Mode**: On-demand for cost optimization

## Data Model

### Product Schema
```json
{
  "productId": "uuid-string",
  "name": "Product Name",
  "category": "Electronics",
  "brand": "BrandName",
  "attributes": {
    "color": "Blue",
    "size": "Large",
    "weight": "2.5kg",
    "customField": "customValue"
  },
  "createdAt": "2024-12-01T14:35:22.000Z",
  "updatedAt": "2024-12-01T14:35:22.000Z"
}
```

### Sample Data Structure
The system will include diverse sample products:
- Electronics (smartphones, laptops, tablets)
- Clothing (shirts, pants, shoes)
- Home & Garden (furniture, tools, appliances)
- Books (fiction, non-fiction, textbooks)

## API Design

### Request/Response Patterns

#### List Products
```
GET /products?category=Electronics&brand=Apple&limit=10&lastKey=abc123

Response:
{
  "products": [...],
  "lastEvaluatedKey": "xyz789",
  "count": 10
}
```

#### Create Product
```
POST /products
{
  "name": "iPhone 15",
  "category": "Electronics",
  "brand": "Apple",
  "attributes": {
    "storage": "128GB",
    "color": "Blue"
  }
}

Response:
{
  "productId": "uuid",
  "message": "Product created successfully"
}
```

## Security Considerations

- API Gateway handles request validation
- Lambda functions use least-privilege IAM roles
- DynamoDB access restricted to Lambda execution role
- No authentication required (prototype system)

## Performance Considerations

- DynamoDB on-demand scaling for variable workloads
- Lambda cold start optimization with minimal dependencies
- Pagination for large result sets
- GSI for efficient filtering operations

## Error Handling

- Consistent error response format
- Appropriate HTTP status codes
- Detailed error messages for debugging
- Lambda function error logging to CloudWatch

## Deployment Strategy

- AWS CDK for Infrastructure as Code
- Single stack deployment
- Environment-specific configurations
- Automated sample data population

## Monitoring and Logging

- CloudWatch Logs for Lambda function execution
- API Gateway access logs
- DynamoDB metrics monitoring
- Custom metrics for business logic tracking
