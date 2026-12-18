jest.mock('@adobe/aio-sdk', () => ({
  Core: {
    Logger: () => ({ info: jest.fn(), error: jest.fn() })
  }
}))

const { main } = require('../actions/products')

describe('products CORS', () => {
  test.each(['options', 'OPTIONS'])('handles %s on the products endpoint', async method => {
    const response = await main({ __ow_method: method })

    expect(response.statusCode).toBe(200)
    expect(response.headers).toEqual(expect.objectContaining({
      'Access-Control-Allow-Origin': 'http://localhost:3000',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, x-gw-ims-org-id'
    }))
  })

  test('includes the allowed origin on successful and error responses', async () => {
    const success = await main({ __ow_method: 'get' })
    const error = await main({ __ow_method: 'patch' })

    expect(success.statusCode).toBe(200)
    expect(error.statusCode).toBe(405)
    expect(success.headers['Access-Control-Allow-Origin']).toBe('http://localhost:3000')
    expect(error.headers['Access-Control-Allow-Origin']).toBe('http://localhost:3000')
  })
})
