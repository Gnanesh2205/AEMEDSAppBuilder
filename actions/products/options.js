 
function main() {
  return {
    statusCode: 200,
    headers: {
      'Access-Control-Allow-Origin': 'http://localhost:3000',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers':
        'Authorization, Content-Type, x-gw-ims-org-id',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin'
    }
  };
}
 
exports.main = main;
 