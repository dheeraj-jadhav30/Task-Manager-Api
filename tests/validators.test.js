import { describe, it } from 'node:test'

import assert from 'node:assert/strict'
import { validateRegister, validateLogin } from '../src/validators/auth.validator.js'
import {
  validateCreateTask,
  validateUpdateTask,
  validateTaskIdParam
} from '../src/validators/task.validator.js'

/**
 * Helper to simulate Express middleware execution
 */
function mockRequest(middleware, req = {}) {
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

  middleware(req, res, next)

  return { statusCode, jsonBody, nextCalled, req }
}

describe('Auth Validators', () => {
  describe('validateRegister', () => {
    it('should reject missing fields with 400 and list errors', () => {
      const result = mockRequest(validateRegister, { body: {} })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.strictEqual(result.jsonBody.status, 'error')

      const fields = result.jsonBody.errors.map((e) => e.field)
      assert.ok(fields.includes('username'))
      assert.ok(fields.includes('email'))
      assert.ok(fields.includes('password'))
    })

    it('should reject username shorter than 3 characters', () => {
      const result = mockRequest(validateRegister, {
        body: { username: 'ab', email: 'test@example.com', password: 'password123' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'username'))
    })

    it('should reject username with invalid characters', () => {
      const result = mockRequest(validateRegister, {
        body: { username: 'user name!', email: 'test@example.com', password: 'password123' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(
        result.jsonBody.errors.some((e) =>
          e.message.includes('only contain letters, numbers, and underscores')
        )
      )
    })

    it('should reject invalid email format', () => {
      const result = mockRequest(validateRegister, {
        body: { username: 'john_doe', email: 'invalid-email-format', password: 'password123' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'email'))
    })

    it('should reject password with less than 6 characters', () => {
      const result = mockRequest(validateRegister, {
        body: { username: 'john_doe', email: 'john@example.com', password: '123' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'password'))
    })

    it('should pass and sanitize valid payload (trim username, lowercase email)', () => {
      const req = {
        body: {
          username: '  valid_user  ',
          email: '  JOHN.DOE@Example.COM  ',
          password: 'securepassword'
        }
      }
      const result = mockRequest(validateRegister, req)
      assert.strictEqual(result.statusCode, 200)
      assert.strictEqual(result.nextCalled, true)
      assert.strictEqual(req.body.username, 'valid_user')
      assert.strictEqual(req.body.email, 'john.doe@example.com')
    })
  })

  describe('validateLogin', () => {
    it('should reject missing email and password', () => {
      const result = mockRequest(validateLogin, { body: {} })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.strictEqual(result.jsonBody.errors.length, 2)
    })

    it('should reject invalid email format on login', () => {
      const result = mockRequest(validateLogin, {
        body: { email: 'bademail', password: 'password123' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'email'))
    })

    it('should pass valid login credentials and sanitize email', () => {
      const req = {
        body: { email: ' User@Domain.COM ', password: 'password123' }
      }
      const result = mockRequest(validateLogin, req)
      assert.strictEqual(result.statusCode, 200)
      assert.strictEqual(result.nextCalled, true)
      assert.strictEqual(req.body.email, 'user@domain.com')
    })
  })
})

describe('Task Validators', () => {
  describe('validateCreateTask', () => {
    it('should reject missing task title', () => {
      const result = mockRequest(validateCreateTask, { body: {} })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'title'))
    })

    it('should reject whitespace-only task title', () => {
      const result = mockRequest(validateCreateTask, { body: { title: '    ' } })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'title'))
    })

    it('should reject title longer than 100 characters', () => {
      const longTitle = 'a'.repeat(101)
      const result = mockRequest(validateCreateTask, { body: { title: longTitle } })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(
        result.jsonBody.errors.some((e) => e.message.includes('cannot exceed 100 characters'))
      )
    })

    it('should reject invalid status enum value', () => {
      const result = mockRequest(validateCreateTask, {
        body: { title: 'Do laundry', status: 'archived' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'status'))
    })

    it('should reject invalid priority enum value', () => {
      const result = mockRequest(validateCreateTask, {
        body: { title: 'Do laundry', priority: 'critical' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'priority'))
    })

    it('should reject invalid dueDate format', () => {
      const result = mockRequest(validateCreateTask, {
        body: { title: 'Do laundry', dueDate: 'not-a-date' }
      })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'dueDate'))
    })

    it('should pass and trim valid task payload', () => {
      const req = {
        body: {
          title: '  Complete project documentation  ',
          description: '  Write detailed API specs  ',
          status: 'in-progress',
          priority: 'high',
          dueDate: '2026-12-31'
        }
      }
      const result = mockRequest(validateCreateTask, req)
      assert.strictEqual(result.statusCode, 200)
      assert.strictEqual(result.nextCalled, true)
      assert.strictEqual(req.body.title, 'Complete project documentation')
      assert.strictEqual(req.body.description, 'Write detailed API specs')
    })
  })

  describe('validateUpdateTask', () => {
    it('should reject update if no valid fields are provided', () => {
      const result = mockRequest(validateUpdateTask, { body: {} })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === '_general'))
    })

    it('should reject update with empty title', () => {
      const result = mockRequest(validateUpdateTask, { body: { title: '   ' } })
      assert.strictEqual(result.statusCode, 400)
      assert.strictEqual(result.nextCalled, false)
      assert.ok(result.jsonBody.errors.some((e) => e.field === 'title'))
    })

    it('should pass partial update with valid single field', () => {
      const req = { body: { status: 'completed' } }
      const result = mockRequest(validateUpdateTask, req)
      assert.strictEqual(result.statusCode, 200)
      assert.strictEqual(result.nextCalled, true)
    })
  })

  describe('validateTaskIdParam', () => {
    it('should reject non-hex or invalid length task ID', () => {
      const invalidIds = ['123', 'notanid', '507f1f77bcf86cd79943901z', '507f1f77bcf86cd799439011aa']
      for (const id of invalidIds) {
        const result = mockRequest(validateTaskIdParam, { params: { id } })
        assert.strictEqual(result.statusCode, 400, `Expected 400 for id: ${id}`)
        assert.strictEqual(result.nextCalled, false)
        assert.ok(result.jsonBody.errors.some((e) => e.field === 'id'))
      }
    })

    it('should accept valid 24-character hex MongoDB ObjectId', () => {
      const validId = '507f1f77bcf86cd799439011'
      const result = mockRequest(validateTaskIdParam, { params: { id: validId } })
      assert.strictEqual(result.statusCode, 200)
      assert.strictEqual(result.nextCalled, true)
    })
  })
})
