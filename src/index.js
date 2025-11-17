const { v4: uuidv4 } = require('uuid')

// TodoService class using private fields (Node 16 feature)
class TodoService {
  #todos = new Map()
  #config = {}

  constructor (config = {}) {
    // Logical assignment operators (Node 16 feature)
    config.maxTitleLength ??= 255
    config.timeout ??= 30000
    config.enableLogging &&= process.env.NODE_ENV !== 'production'
    this.#config = config
  }

  validateTodo (todo) {
    if (!todo || typeof todo !== 'object') {
      throw new Error('Invalid todo object')
    }

    if (!todo.title || typeof todo.title !== 'string') {
      throw new Error('Title is required and must be a non-empty string')
    }

    // String.replaceAll() for sanitization (Node 16 feature)
    const sanitizedTitle = todo.title.replaceAll('\n', ' ').replaceAll('\r', ' ').trim()

    if (sanitizedTitle.length === 0) {
      throw new Error('Title is required and must be a non-empty string')
    }

    if (sanitizedTitle.length > this.#config.maxTitleLength) {
      throw new Error(`Title must be less than ${this.#config.maxTitleLength} characters`)
    }

    return sanitizedTitle
  }

  getAll () {
    return Array.from(this.#todos.values())
  }

  get (id) {
    return this.#todos.get(id)
  }

  create (todoData) {
    const sanitizedTitle = this.validateTodo(todoData)
    const todo = {
      id: uuidv4(),
      title: sanitizedTitle,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    this.#todos.set(todo.id, todo)
    return todo
  }

  update (id, updates) {
    const existingTodo = this.#todos.get(id)
    if (!existingTodo) return null

    if (updates.title !== undefined) {
      existingTodo.title = this.validateTodo({ title: updates.title })
    }

    if (updates.completed !== undefined) {
      if (typeof updates.completed !== 'boolean') {
        throw new Error('Completed must be a boolean')
      }
      existingTodo.completed = updates.completed
    }

    // Ensure timestamp is different (Node 16 approach)
    const now = new Date()
    if (now.toISOString() === existingTodo.updatedAt) {
      now.setMilliseconds(now.getMilliseconds() + 1)
    }
    existingTodo.updatedAt = now.toISOString()
    this.#todos.set(id, existingTodo)
    return existingTodo
  }

  delete (id) {
    return this.#todos.delete(id)
  }

  exists (id) {
    return this.#todos.has(id)
  }
}

// Global service instance
const todoService = new TodoService()

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
}

// Enhanced error handling with context (Node 16 approach)
const createErrorResponse = (statusCode, message, context = {}) => {
  const error = new Error(message)
  // Node 16: Manual error context (Node 20+ would use error.cause)
  error.context = context

  return {
    statusCode,
    headers,
    body: JSON.stringify({
      error: message,
      ...(process.env.NODE_ENV === 'development' && { context })
    })
  }
}

const createResponse = (statusCode, body) => ({
  statusCode,
  headers,
  body: JSON.stringify(body)
})

// AbortController for request timeout handling (Node 16 feature)
const withTimeout = async (operation, timeoutMs = 25000) => {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const result = await operation(controller.signal)
    clearTimeout(timeoutId)
    return result
  } catch (error) {
    clearTimeout(timeoutId)
    if (controller.signal.aborted) {
      throw new Error('Operation timed out')
    }
    throw error
  }
}

const handleGetTodos = async () => {
  return withTimeout(async () => {
    const todoList = todoService.getAll()
    return createResponse(200, { todos: todoList })
  })
}

const handleGetTodo = async (id) => {
  return withTimeout(async () => {
    // Input validation with logical operators
    const validId = id?.trim?.() || null

    if (!validId || validId === 'null' || validId === 'undefined') {
      return createErrorResponse(400, 'Todo ID is required', { providedId: id })
    }

    const todo = todoService.get(validId)
    if (!todo) {
      return createErrorResponse(404, 'Todo not found', { requestedId: validId })
    }

    return createResponse(200, { todo })
  })
}

const handleCreateTodo = async (body) => {
  return withTimeout(async () => {
    try {
      const todoData = JSON.parse(body || '{}')
      const todo = todoService.create(todoData)
      return createResponse(201, { todo })
    } catch (error) {
      return createErrorResponse(400, error.message, {
        originalBody: body?.substring?.(0, 100)
      })
    }
  })
}

const handleUpdateTodo = async (id, body) => {
  return withTimeout(async () => {
    const validId = id?.trim?.() || null

    if (!validId || validId === 'null' || validId === 'undefined') {
      return createErrorResponse(400, 'Todo ID is required', { providedId: id })
    }

    if (!todoService.exists(validId)) {
      return createErrorResponse(404, 'Todo not found', { requestedId: validId })
    }

    try {
      const updates = JSON.parse(body || '{}')
      const updatedTodo = todoService.update(validId, updates)
      return createResponse(200, { todo: updatedTodo })
    } catch (error) {
      return createErrorResponse(400, error.message, {
        todoId: validId,
        originalBody: body?.substring?.(0, 100)
      })
    }
  })
}

const handleDeleteTodo = async (id) => {
  return withTimeout(async () => {
    const validId = id?.trim?.() || null

    if (!validId || validId === 'null' || validId === 'undefined') {
      return createErrorResponse(400, 'Todo ID is required', { providedId: id })
    }

    if (!todoService.exists(validId)) {
      return createErrorResponse(404, 'Todo not found', { requestedId: validId })
    }

    todoService.delete(validId)
    return createResponse(204, {})
  })
}

const handler = async (event) => {
  try {
    const { httpMethod, pathParameters, body } = event
    const id = pathParameters?.id

    // Handle CORS preflight
    if (httpMethod === 'OPTIONS') {
      return createResponse(200, {})
    }

    // Route to appropriate handler (all now async)
    switch (httpMethod) {
      case 'GET':
        return pathParameters?.id !== undefined
          ? await handleGetTodo(id)
          : await handleGetTodos()
      case 'POST':
        return await handleCreateTodo(body)
      case 'PUT':
        return await handleUpdateTodo(id, body)
      case 'DELETE':
        return await handleDeleteTodo(id)
      default:
        return createErrorResponse(405, 'Method not allowed', { method: httpMethod })
    }
  } catch (error) {
    // Enhanced error logging with context
    const errorContext = {
      method: event.httpMethod,
      path: event.path,
      timestamp: new Date().toISOString()
    }

    console.error('Unhandled error:', error.message, errorContext)
    return createErrorResponse(500, 'Internal server error')
  }
}

// Export for testing and Lambda
exports.handler = handler
module.exports = { handler, TodoService }
