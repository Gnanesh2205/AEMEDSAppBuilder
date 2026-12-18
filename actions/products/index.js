const { Core } = require('@adobe/aio-sdk');
 
const ALLOWED_ORIGIN = 'http://localhost:3000';
 
let products = [
  { id: 1, name: 'Millet Cookies', price: 120, category: 'Snacks' },
  { id: 2, name: 'Ragi Flour', price: 80, category: 'Flour' },
  { id: 3, name: 'Jowar Biscuits', price: 100, category: 'Snacks' }
];
 
function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'Authorization, Content-Type, x-gw-ims-org-id',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}
 
function respond(statusCode, body = {}) {
  return {
    statusCode,
    headers: corsHeaders(),
    body
  };
}
 
async function main(params) {
  const logger = Core.Logger('products', {
    level: params.LOG_LEVEL || 'info'
  });
 
  try {
    const method = String(
      params.__ow_method || 'GET'
    ).toUpperCase();
 
    logger.info(`Products API called: ${method}`);
 
    // Browser CORS preflight
    if (method === 'OPTIONS') {
      return {
        statusCode: 204,
        headers: corsHeaders()
      };
    }
 
    // GET products
    if (method === 'GET') {
      let id = params.id;
 
      if (id === undefined && params.__ow_query) {
        const query = new URLSearchParams(params.__ow_query);
        id = query.get('id');
      }
 
      if (id !== undefined && id !== null && id !== '') {
        const product = products.find(
          item => item.id === Number(id)
        );
 
        if (!product) {
          return respond(404, {
            success: false,
            message: 'Product not found'
          });
        }
 
        return respond(200, {
          success: true,
          product
        });
      }
 
      return respond(200, {
        success: true,
        total: products.length,
        products
      });
    }
 
    // POST a new product
    if (method === 'POST') {
      let body;
 
      if (params.__ow_body !== undefined) {
        body = params.__ow_body;
 
        if (typeof body === 'string') {
          body = JSON.parse(body);
        }
      } else if (params.body !== undefined) {
        body = params.body;
 
        if (typeof body === 'string') {
          body = JSON.parse(body);
        }
      } else {
        body = {
          name: params.name,
          price: params.price,
          category: params.category
        };
      }
 
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return respond(400, {
          success: false,
          message: 'A valid JSON product object is required'
        });
      }
 
      const { name, price, category } = body;
 
      if (
        typeof name !== 'string' ||
        !name.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0 ||
        typeof category !== 'string' ||
        !category.trim()
      ) {
        return respond(400, {
          success: false,
          message: 'Provide a valid name, positive price and category'
        });
      }
 
      const newProduct = {
        id: Math.max(0, ...products.map(item => item.id)) + 1,
        name: name.trim(),
        price: Number(price),
        category: category.trim()
      };
 
      products.push(newProduct);
 
      return respond(201, {
        success: true,
        message: 'Product created successfully',
        product: newProduct
      });
    }
 
    return respond(405, {
      success: false,
      message: 'Method not allowed. Use GET or POST.'
    });
 
  } catch (error) {
    logger.error(error);
 
    if (error instanceof SyntaxError) {
      return respond(400, {
        success: false,
        message: 'Invalid JSON request body'
      });
    }
 
    return respond(500, {
      success: false,
      message: 'Internal server error'
    });
  }
}
 
exports.main = main;
