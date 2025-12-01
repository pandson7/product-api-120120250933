import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class ProductApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '120120250933';

    // DynamoDB Table
    const productsTable = new dynamodb.Table(this, `ProductsTable${suffix}`, {
      tableName: `ProductSpecifications${suffix}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Enable auto scaling
    productsTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    }).scaleOnUtilization({
      targetUtilizationPercent: 70,
    });

    productsTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    }).scaleOnUtilization({
      targetUtilizationPercent: 70,
    });

    // GSI for category filtering
    productsTable.addGlobalSecondaryIndex({
      indexName: `category-index${suffix}`,
      partitionKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // GSI for brand filtering
    productsTable.addGlobalSecondaryIndex({
      indexName: `brand-index${suffix}`,
      partitionKey: { name: 'brand', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // Lambda Functions
    const createProductFunction = new lambda.Function(this, `CreateProduct${suffix}`, {
      functionName: `createProduct${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { randomUUID } = require('crypto');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  try {
    const body = JSON.parse(event.body);
    const { name, category, brand, attributes = {} } = body;

    if (!name || !category || !brand) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Missing required fields: name, category, brand' })
      };
    }

    const productId = randomUUID();
    const now = new Date().toISOString();

    const item = {
      productId,
      name,
      category,
      brand,
      attributes,
      createdAt: now,
      updatedAt: now
    };

    await docClient.send(new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: item
    }));

    return {
      statusCode: 201,
      headers,
      body: JSON.stringify({ productId, message: 'Product created successfully' })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    const getProductFunction = new lambda.Function(this, `GetProduct${suffix}`, {
      functionName: `getProduct${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  try {
    const productId = event.pathParameters.id;

    const result = await docClient.send(new GetCommand({
      TableName: process.env.TABLE_NAME,
      Key: { productId }
    }));

    if (!result.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Product not found' })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result.Item)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    const listProductsFunction = new lambda.Function(this, `ListProducts${suffix}`, {
      functionName: `listProducts${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand, QueryCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  try {
    const { category, brand, limit = '10', lastKey } = event.queryStringParameters || {};
    
    let command;
    let params = {
      TableName: process.env.TABLE_NAME,
      Limit: parseInt(limit)
    };

    if (lastKey) {
      params.ExclusiveStartKey = JSON.parse(decodeURIComponent(lastKey));
    }

    if (category) {
      command = new QueryCommand({
        ...params,
        IndexName: 'category-index${suffix}',
        KeyConditionExpression: 'category = :category',
        ExpressionAttributeValues: { ':category': category }
      });
    } else if (brand) {
      command = new QueryCommand({
        ...params,
        IndexName: 'brand-index${suffix}',
        KeyConditionExpression: 'brand = :brand',
        ExpressionAttributeValues: { ':brand': brand }
      });
    } else {
      command = new ScanCommand(params);
    }

    const result = await docClient.send(command);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        products: result.Items || [],
        lastEvaluatedKey: result.LastEvaluatedKey,
        count: result.Items?.length || 0
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    const updateProductFunction = new lambda.Function(this, `UpdateProduct${suffix}`, {
      functionName: `updateProduct${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, UpdateCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  try {
    const productId = event.pathParameters.id;
    const updates = JSON.parse(event.body);

    // Check if product exists
    const existing = await docClient.send(new GetCommand({
      TableName: process.env.TABLE_NAME,
      Key: { productId }
    }));

    if (!existing.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Product not found' })
      };
    }

    // Build update expression with attribute names
    let updateExpression = 'SET updatedAt = :updatedAt';
    let expressionAttributeNames = {};
    let expressionAttributeValues = {
      ':updatedAt': new Date().toISOString()
    };

    Object.keys(updates).forEach((key, index) => {
      if (key !== 'productId' && key !== 'createdAt') {
        const attrName = \`#attr\${index}\`;
        const attrValue = \`:val\${index}\`;
        updateExpression += \`, \${attrName} = \${attrValue}\`;
        expressionAttributeNames[attrName] = key;
        expressionAttributeValues[attrValue] = updates[key];
      }
    });

    await docClient.send(new UpdateCommand({
      TableName: process.env.TABLE_NAME,
      Key: { productId },
      UpdateExpression: updateExpression,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ message: 'Product updated successfully' })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    const deleteProductFunction = new lambda.Function(this, `DeleteProduct${suffix}`, {
      functionName: `deleteProduct${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, GetCommand, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
  };

  try {
    const productId = event.pathParameters.id;

    // Check if product exists
    const existing = await docClient.send(new GetCommand({
      TableName: process.env.TABLE_NAME,
      Key: { productId }
    }));

    if (!existing.Item) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Product not found' })
      };
    }

    await docClient.send(new DeleteCommand({
      TableName: process.env.TABLE_NAME,
      Key: { productId }
    }));

    return {
      statusCode: 204,
      headers,
      body: ''
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Sample data population function
    const populateDataFunction = new lambda.Function(this, `PopulateData${suffix}`, {
      functionName: `populateData${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, BatchWriteCommand } = require('@aws-sdk/lib-dynamodb');
const { randomUUID } = require('crypto');

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const sampleProducts = [
  {
    name: 'iPhone 15 Pro',
    category: 'Electronics',
    brand: 'Apple',
    attributes: { storage: '256GB', color: 'Natural Titanium', screen: '6.1 inch' }
  },
  {
    name: 'Galaxy S24 Ultra',
    category: 'Electronics',
    brand: 'Samsung',
    attributes: { storage: '512GB', color: 'Titanium Black', screen: '6.8 inch' }
  },
  {
    name: 'MacBook Pro',
    category: 'Electronics',
    brand: 'Apple',
    attributes: { processor: 'M3 Pro', ram: '18GB', storage: '512GB SSD' }
  },
  {
    name: 'Classic T-Shirt',
    category: 'Clothing',
    brand: 'Nike',
    attributes: { size: 'L', color: 'Navy Blue', material: '100% Cotton' }
  },
  {
    name: 'Running Shoes',
    category: 'Clothing',
    brand: 'Adidas',
    attributes: { size: '10', color: 'Black/White', type: 'Running' }
  },
  {
    name: 'Office Chair',
    category: 'Home & Garden',
    brand: 'Herman Miller',
    attributes: { material: 'Mesh', adjustable: true, warranty: '12 years' }
  },
  {
    name: 'The Great Gatsby',
    category: 'Books',
    brand: 'Scribner',
    attributes: { author: 'F. Scott Fitzgerald', pages: 180, genre: 'Fiction' }
  }
];

exports.handler = async (event) => {
  try {
    const now = new Date().toISOString();
    const items = sampleProducts.map(product => ({
      PutRequest: {
        Item: {
          productId: randomUUID(),
          ...product,
          createdAt: now,
          updatedAt: now
        }
      }
    }));

    await docClient.send(new BatchWriteCommand({
      RequestItems: {
        [process.env.TABLE_NAME]: items
      }
    }));

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Sample data populated successfully' })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
      `),
      environment: {
        TABLE_NAME: productsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Grant DynamoDB permissions
    productsTable.grantReadWriteData(createProductFunction);
    productsTable.grantReadWriteData(getProductFunction);
    productsTable.grantReadWriteData(listProductsFunction);
    productsTable.grantReadWriteData(updateProductFunction);
    productsTable.grantReadWriteData(deleteProductFunction);
    productsTable.grantReadWriteData(populateDataFunction);

    // API Gateway
    const api = new apigateway.RestApi(this, `ProductApi${suffix}`, {
      restApiName: `ProductAPI${suffix}`,
      description: 'Product specifications API',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    // Products resource
    const products = api.root.addResource('products');
    
    // GET /products
    products.addMethod('GET', new apigateway.LambdaIntegration(listProductsFunction));
    
    // POST /products
    products.addMethod('POST', new apigateway.LambdaIntegration(createProductFunction));

    // Individual product resource
    const product = products.addResource('{id}');
    
    // GET /products/{id}
    product.addMethod('GET', new apigateway.LambdaIntegration(getProductFunction));
    
    // PUT /products/{id}
    product.addMethod('PUT', new apigateway.LambdaIntegration(updateProductFunction));
    
    // DELETE /products/{id}
    product.addMethod('DELETE', new apigateway.LambdaIntegration(deleteProductFunction));

    // Note: Sample data will be populated manually after deployment

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'Product API URL',
    });

    new cdk.CfnOutput(this, 'TableName', {
      value: productsTable.tableName,
      description: 'DynamoDB Table Name',
    });
  }
}
