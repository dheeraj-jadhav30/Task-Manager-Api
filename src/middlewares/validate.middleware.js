/**
 * Validation Middleware
 * 
 * Intercepts incoming requests and executes validation rules against
 * req.body, req.params, and/or req.query before reaching the controller.
 * 
 * If validation fails, responds with a 400 Bad Request containing a list
 * of specific field errors. If validation passes, optionally applies sanitized
 * values to the request object and proceeds to next().
 */

export const validate = (schema) => {
  return (req, res, next) => {
    const errors = []
    const locations = ['body', 'params', 'query']

    for (const location of locations) {
      if (!schema[location]) continue

      // Ensure target object exists on req
      if (!req[location]) {
        req[location] = {}
      }

      const target = req[location]

      // Optional whole-target validator (e.g., ensuring body is not empty on PATCH)
      if (typeof schema[location]._custom === 'function') {
        const customResult = schema[location]._custom(target, req)
        if (typeof customResult === 'string') {
          errors.push({ field: '_general', location, message: customResult })
        }
      }

      for (const [field, rules] of Object.entries(schema[location])) {
        if (field.startsWith('_')) continue // Skip internal helpers like _custom

        const value = target[field]
        const ruleList = Array.isArray(rules) ? rules : [rules]

        for (const rule of ruleList) {
          const result = rule(value, req)
          if (typeof result === 'string') {
            errors.push({ field, location, message: result })
            break // Stop at first failing rule for this field
          } else if (result && result.error) {
            errors.push({ field, location, message: result.error })
            break
          } else if (result && result.sanitized !== undefined) {
            target[field] = result.sanitized
          }
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors
      })
    }

    next()
  }
}

export default validate
