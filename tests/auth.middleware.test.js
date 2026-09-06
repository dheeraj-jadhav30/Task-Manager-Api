import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import authMiddleware from '../src/middlewares/auth.middleware.js'
import userModel from '../src/models/user.model.js'

function mockMiddlewareCall(middleware, req = {}) {
  let statusCode = 200
  let jsonBody = null
  let nextCalled = false

  const res = {
    status(code) {
      statusCode = code
      return this
    },
    json(data) {
      jsonBody = data
      return this
    }
  }

  const next = () => {
    nextCalled = true
  }

  return middleware(req, res, next).then(() => {
    return { statusCode, jsonBody, nextCalled, req }
  })
}

describe('Auth Middleware', () => {
  const JWT_SECRET = 'test_secret_key_12345'
  process.env.JWT_SECRET = JWT_SECRET

  it('should return 403 when token is completely absent', async () => {
    const result = await mockMiddlewareCall(authMiddleware, { cookies: {}, headers: {} })
    assert.strictEqual(result.statusCode, 403)
    assert.strictEqual(result.nextCalled, false)
    assert.strictEqual(result.jsonBody.message, "you haven't register or login yet")
  })

  it('should return 401 for an invalid / malformed token', async () => {
    const result = await mockMiddlewareCall(authMiddleware, {
      cookies: { token: 'invalid.jwt.token' },
      headers: {}
    })
    assert.strictEqual(result.statusCode, 401)
    assert.strictEqual(result.nextCalled, false)
    assert.strictEqual(result.jsonBody.message, 'unauthorized:invalid token')
  })

  it('should return 401 for an expired token', async () => {
    const expiredToken = jwt.sign({ id: '123' }, JWT_SECRET, { expiresIn: '-1s' })
    const result = await mockMiddlewareCall(authMiddleware, {
      cookies: { token: expiredToken },
      headers: {}
    })
    assert.strictEqual(result.statusCode, 401)
    assert.strictEqual(result.nextCalled, false)
    assert.strictEqual(result.jsonBody.message, 'Unauthorized:token has expired')
  })

  it('should populate req.user and call next() with valid token and user', async () => {
    const fakeUserId = '507f1f77bcf86cd799439011'
    const validToken = jwt.sign({ id: fakeUserId }, JWT_SECRET, { expiresIn: '1h' })

    const originalFindById = userModel.findById
    userModel.findById = async (id) => {
      if (id === fakeUserId) {
        return { _id: fakeUserId, username: 'testuser', email: 'test@example.com' }
      }
      return null
    }

    try {
      const req = {
        cookies: {},
        headers: { authorization: `Bearer ${validToken}` }
      }
      const result = await mockMiddlewareCall(authMiddleware, req)
      assert.strictEqual(result.statusCode, 200)
      assert.strictEqual(result.nextCalled, true)
      assert.strictEqual(req.user.username, 'testuser')
    } finally {
      userModel.findById = originalFindById
    }
  })
})
