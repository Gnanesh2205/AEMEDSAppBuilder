const { Core } = require('@adobe/aio-sdk');
 
// Demo storage. Data is temporary and can reset
// when Runtime instances restart.
let products = [
  { id: 1, name: 'Millet Cookies', price: 120, category: 'Snacks' },
  { id: 2, name: 'Ragi Flour', price: 80, category: 'Flour' },
  { id: 3, name: 'Jowar Biscuits', price: 100, category: 'Snacks' }
];
 
function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json'
    },
    body
  };
}
 
function getBody(params) {
  let body = params.__ow_body ?? params.body;
 
  if (typeof body === 'string') {
    // Runtime can provide a base64-encoded JSON body.
    try {
      body = JSON.parse(body);
    } catch {
      try {
        body = JSON.parse(
          Buffer.from(body, 'base64').toString('utf8')
        );
      } catch {
        throw new SyntaxError('Invalid JSON request body');
      }
    }
  }
 
  // Supports the local App Builder dev server
  // when request properties are passed individually.
  if (body === undefined) {
    body = {
      name: params.name,
      price: params.price,
      category: params.category
    };
  }
 
  return body;
}
 
function getId(params) {
  if (params.id !== undefined) {
    return Number(params.id);
  }
 
  const query = new URLSearchParams(params.__ow_query || '');
  return Number(query.get('id'));
}
 
function validProduct(data) {
  return (
    data &&
    typeof data.name === 'string' &&
    data.name.trim() !== '' &&
    Number.isFinite(Number(data.price)) &&
    Number(data.price) > 0 &&
    typeof data.category === 'string' &&
    data.category.trim() !== ''
  );
}
 
async function main(params) {
  const logger = Core.Logger('products', {
    level: params.LOG_LEVEL || 'info'
  });
 
  try {
    const method = String(
      params.__ow_method || 'GET'
    ).toUpperCase();
 
    logger.info(`Products API: ${method}`);
 
    // READ: Get all products or one product
    if (method === 'GET') {
      if (params.id !== undefined || (params.__ow_query || '').includes('id=')) {
        const id = getId(params);
        const product = products.find(item => item.id === id);
 
        if (!product) {
          return response(404, {
            success: false,
            message: 'Product not found'
          });
        }
 
        return response(200, {
          success: true,
          product
        });
      }
 
      return response(200, {
        success: true,
        total: products.length,
        products
      });
    }
 
    // CREATE: Add a product
    if (method === 'POST') {
      const body = getBody(params);
 
      if (!validProduct(body)) {
        return response(400, {
          success: false,
          message: 'Provide a valid name, positive price and category'
        });
      }
 
      const newProduct = {
        id: Math.max(0, ...products.map(p => p.id)) + 1,
        name: body.name.trim(),
        price: Number(body.price),
        category: body.category.trim()
      };
 
      products.push(newProduct);
 
      return response(201, {
        success: true,
        message: 'Product created successfully',
        product: newProduct
      });
    }
 
    // UPDATE: Modify an existing product
    if (method === 'PUT') {
      const id = getId(params);
      const index = products.findIndex(item => item.id === id);
 
      if (index === -1) {
        return response(404, {
          success: false,
          message: 'Product not found'
        });
      }
 
      const body = getBody(params);
 
      if (!validProduct(body)) {
        return response(400, {
          success: false,
          message: 'Provide a valid name, positive price and category'
        });
      }
 
      products[index] = {
        id,
        name: body.name.trim(),
        price: Number(body.price),
        category: body.category.trim()
      };
 
      return response(200, {
        success: true,
        message: 'Product updated successfully',
        product: products[index]
      });
    }
 
    // DELETE: Remove a product
    if (method === 'DELETE') {
      const id = getId(params);
      const index = products.findIndex(item => item.id === id);
 
      if (index === -1) {
        return response(404, {
          success: false,
          message: 'Product not found'
        });
      }
 
      const deletedProduct = products.splice(index, 1)[0];
 
      return response(200, {
        success: true,
        message: 'Product deleted successfully',
        product: deletedProduct
      });
    }
 
    return response(405, {
      success: false,
      message: 'Method not allowed'
    });
 
  } catch (error) {
    logger.error(error);
 
    return response(
      error instanceof SyntaxError ? 400 : 500,
      {
        success: false,
        message: error instanceof SyntaxError
          ? 'Invalid JSON request body'
          : 'Internal server error'
      }
    );
  }
}
 
exports.main = main;
