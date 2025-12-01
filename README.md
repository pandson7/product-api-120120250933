# Product API - AWS Serverless Solution

A complete AWS serverless solution for managing product specifications with flexible JSON schema support, built using AWS CDK, Lambda, DynamoDB, and API Gateway.

## 🏗️ Architecture

This project implements a RESTful API using AWS serverless technologies:

- **API Gateway**: RESTful endpoints with CORS support
- **AWS Lambda**: 5 Node.js 22.x functions for CRUD operations
- **DynamoDB**: NoSQL database with GSI indexes for efficient querying
- **AWS CDK**: Infrastructure as Code with TypeScript

## 🚀 Features

- ✅ **Flexible JSON Schema**: Store any product attributes as JSON
- ✅ **RESTful API Design**: Standard HTTP methods and status codes
- ✅ **CORS Support**: Ready for web application integration
- ✅ **Input Validation**: Comprehensive error handling
- ✅ **Pagination**: Handle large datasets efficiently
- ✅ **Filtering**: Query by category and brand
- ✅ **Auto-scaling**: DynamoDB auto-scaling configuration
- ✅ **Infrastructure as Code**: Fully automated deployment

## 📋 API Endpoints

**Base URL**: `https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/`

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | List all products with optional filtering |
| `GET` | `/products/{id}` | Retrieve specific product by ID |
| `POST` | `/products` | Create new product |
| `PUT` | `/products/{id}` | Update existing product |
| `DELETE` | `/products/{id}` | Delete product |

### Query Parameters

- `category` - Filter products by category
- `brand` - Filter products by brand  
- `limit` - Limit number of results (pagination)

## 🛠️ Prerequisites

- Node.js 18+ and npm
- AWS CLI configured with appropriate permissions
- AWS CDK CLI installed (`npm install -g aws-cdk`)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd product-api-120120250933
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Deploy to AWS**
   ```bash
   npm run deploy
   ```

## 🔧 Development

### Project Structure

```
├── bin/                    # CDK app entry point
├── lib/                    # CDK stack definitions
├── lambda/functions/       # Lambda function source code
├── specs/                  # Project specifications
├── generated-diagrams/     # Architecture diagrams
├── cdk.json               # CDK configuration
├── package.json           # Dependencies and scripts
└── tsconfig.json          # TypeScript configuration
```

### Available Scripts

```bash
npm run build      # Compile TypeScript
npm run watch      # Watch for changes
npm run test       # Run tests
npm run cdk        # CDK commands
npm run deploy     # Deploy to AWS
```

## 📊 Sample Data

The system comes pre-populated with sample products:

- **Electronics**: iPhone 15 Pro, Galaxy S24 Ultra, MacBook Pro
- **Clothing**: Classic T-Shirt, Running Shoes
- **Home & Garden**: Office Chair
- **Books**: The Great Gatsby

## 🔍 Usage Examples

### Create a Product
```bash
curl -X POST https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Headphones",
    "category": "Electronics",
    "brand": "AudioTech",
    "price": 199.99,
    "description": "Premium wireless headphones with noise cancellation"
  }'
```

### Get All Products
```bash
curl https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/products
```

### Filter by Category
```bash
curl "https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/products?category=Electronics"
```

### Get Specific Product
```bash
curl https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/products/{product-id}
```

### Update Product
```bash
curl -X PUT https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/products/{product-id} \
  -H "Content-Type: application/json" \
  -d '{"price": 179.99}'
```

### Delete Product
```bash
curl -X DELETE https://6ni60feyqc.execute-api.us-east-1.amazonaws.com/prod/products/{product-id}
```

## 🏛️ AWS Resources

The deployment creates the following AWS resources:

- **CloudFormation Stack**: `ProductApiStack120120250933`
- **DynamoDB Table**: `ProductSpecifications120120250933`
- **Lambda Functions**: 6 functions (5 CRUD + 1 data population)
- **API Gateway**: `ProductAPI120120250933`
- **IAM Roles**: Least-privilege execution roles
- **Auto Scaling**: DynamoDB read/write capacity scaling

## 🔒 Security

- **IAM Roles**: Least-privilege access for all Lambda functions
- **Input Validation**: Prevents injection attacks
- **CORS Configuration**: Secure cross-origin requests
- **No Hardcoded Secrets**: All credentials managed by AWS

## 📈 Performance

- **DynamoDB GSI**: Efficient category and brand filtering
- **Pagination**: Prevents API timeouts on large datasets
- **Auto-scaling**: Handles variable workloads automatically
- **Minimal Dependencies**: Fast Lambda cold starts

## 🧪 Testing

All CRUD operations have been tested and verified:

- ✅ Product creation with flexible attributes
- ✅ Product retrieval by ID
- ✅ Product listing with filtering
- ✅ Product updates with attribute merging
- ✅ Product deletion
- ✅ Error handling for edge cases
- ✅ Input validation

## 📚 Documentation

- [Project Specifications](./specs/)
- [Architecture Diagrams](./generated-diagrams/)
- [JIRA Stories Summary](./jira-stories-summary.md)
- [Project Summary](./PROJECT_SUMMARY.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For questions or issues:

1. Check the [Project Summary](./PROJECT_SUMMARY.md) for implementation details
2. Review the [specifications](./specs/) for requirements
3. Check AWS CloudWatch logs for runtime issues
4. Open an issue in the repository

---

**Built with ❤️ using AWS CDK and TypeScript**
