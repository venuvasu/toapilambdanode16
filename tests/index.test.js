const { handler } = require('../src/index')

describe('Todo API Lambda Function', () => {
  beforeEach(() => {
    // Clear todos before each test
    const { todos } = require('../src/index')
    if (todos) todos.clear()
  })

  describe('GET /todos', () => {
    it('should return empty array when no todos exist', async () => {
      const event = {
        httpMethod: 'GET',
        pathParameters: null,
        body: null
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(200)
      expect(body.todos).toEqual([])
    })
  })

  describe('POST /todos', () => {
    it('should create a new todo', async () => {
      const event = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'Test Todo' })
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(201)
      expect(body.todo).toMatchObject({
        title: 'Test Todo',
        completed: false
      })
      expect(body.todo.id).toBeDefined()
      expect(body.todo.createdAt).toBeDefined()
      expect(body.todo.updatedAt).toBeDefined()
    })

    it('should return 400 for missing title', async () => {
      const event = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({})
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(400)
      expect(body.error).toContain('Title is required')
    })

    it('should return 400 for empty title', async () => {
      const event = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: '   ' })
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(400)
      expect(body.error).toContain('Title is required')
    })

    it('should return 400 for title too long', async () => {
      const event = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'a'.repeat(256) })
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(400)
      expect(body.error).toContain('Title must be less than 255 characters')
    })

    it('should return 400 for invalid JSON', async () => {
      const event = {
        httpMethod: 'POST',
        pathParameters: null,
        body: 'invalid json'
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(400)
      expect(body.error).toBeDefined()
    })
  })

  describe('GET /todos/{id}', () => {
    it('should return a specific todo', async () => {
      // First create a todo
      const createEvent = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'Test Todo' })
      }
      const createResponse = await handler(createEvent)
      const createdTodo = JSON.parse(createResponse.body).todo

      // Then get it
      const getEvent = {
        httpMethod: 'GET',
        pathParameters: { id: createdTodo.id },
        body: null
      }
      const response = await handler(getEvent)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(200)
      expect(body.todo).toEqual(createdTodo)
    })

    it('should return 404 for non-existent todo', async () => {
      const event = {
        httpMethod: 'GET',
        pathParameters: { id: 'non-existent-id' },
        body: null
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(404)
      expect(body.error).toBe('Todo not found')
    })

    it('should return 400 for missing id', async () => {
      const event = {
        httpMethod: 'GET',
        pathParameters: { id: null },
        body: null
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(400)
      expect(body.error).toBe('Todo ID is required')
    })
  })

  describe('PUT /todos/{id}', () => {
    it('should update a todo title', async () => {
      // Create a todo first
      const createEvent = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'Original Title' })
      }
      const createResponse = await handler(createEvent)
      const createdTodo = JSON.parse(createResponse.body).todo

      // Update it
      const updateEvent = {
        httpMethod: 'PUT',
        pathParameters: { id: createdTodo.id },
        body: JSON.stringify({ title: 'Updated Title' })
      }
      const response = await handler(updateEvent)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(200)
      expect(body.todo.title).toBe('Updated Title')
      expect(body.todo.id).toBe(createdTodo.id)
      expect(body.todo.updatedAt).not.toBe(createdTodo.updatedAt)
    })

    it('should update todo completion status', async () => {
      // Create a todo first
      const createEvent = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'Test Todo' })
      }
      const createResponse = await handler(createEvent)
      const createdTodo = JSON.parse(createResponse.body).todo

      // Update completion status
      const updateEvent = {
        httpMethod: 'PUT',
        pathParameters: { id: createdTodo.id },
        body: JSON.stringify({ completed: true })
      }
      const response = await handler(updateEvent)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(200)
      expect(body.todo.completed).toBe(true)
      expect(body.todo.title).toBe('Test Todo')
    })

    it('should return 404 for non-existent todo', async () => {
      const event = {
        httpMethod: 'PUT',
        pathParameters: { id: 'non-existent-id' },
        body: JSON.stringify({ title: 'Updated Title' })
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(404)
      expect(body.error).toBe('Todo not found')
    })

    it('should return 400 for invalid completed value', async () => {
      // Create a todo first
      const createEvent = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'Test Todo' })
      }
      const createResponse = await handler(createEvent)
      const createdTodo = JSON.parse(createResponse.body).todo

      const updateEvent = {
        httpMethod: 'PUT',
        pathParameters: { id: createdTodo.id },
        body: JSON.stringify({ completed: 'invalid' })
      }
      const response = await handler(updateEvent)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(400)
      expect(body.error).toContain('Completed must be a boolean')
    })
  })

  describe('DELETE /todos/{id}', () => {
    it('should delete a todo', async () => {
      // Create a todo first
      const createEvent = {
        httpMethod: 'POST',
        pathParameters: null,
        body: JSON.stringify({ title: 'Test Todo' })
      }
      const createResponse = await handler(createEvent)
      const createdTodo = JSON.parse(createResponse.body).todo

      // Delete it
      const deleteEvent = {
        httpMethod: 'DELETE',
        pathParameters: { id: createdTodo.id },
        body: null
      }
      const response = await handler(deleteEvent)

      expect(response.statusCode).toBe(204)

      // Verify it's deleted
      const getEvent = {
        httpMethod: 'GET',
        pathParameters: { id: createdTodo.id },
        body: null
      }
      const getResponse = await handler(getEvent)
      expect(getResponse.statusCode).toBe(404)
    })

    it('should return 404 for non-existent todo', async () => {
      const event = {
        httpMethod: 'DELETE',
        pathParameters: { id: 'non-existent-id' },
        body: null
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(404)
      expect(body.error).toBe('Todo not found')
    })
  })

  describe('OPTIONS (CORS)', () => {
    it('should handle CORS preflight requests', async () => {
      const event = {
        httpMethod: 'OPTIONS',
        pathParameters: null,
        body: null
      }

      const response = await handler(event)

      expect(response.statusCode).toBe(200)
      expect(response.headers['Access-Control-Allow-Origin']).toBe('*')
      expect(response.headers['Access-Control-Allow-Methods']).toContain('GET')
      expect(response.headers['Access-Control-Allow-Methods']).toContain('POST')
    })
  })

  describe('Unsupported methods', () => {
    it('should return 405 for unsupported HTTP methods', async () => {
      const event = {
        httpMethod: 'PATCH',
        pathParameters: null,
        body: null
      }

      const response = await handler(event)
      const body = JSON.parse(response.body)

      expect(response.statusCode).toBe(405)
      expect(body.error).toBe('Method not allowed')
    })
  })
})
