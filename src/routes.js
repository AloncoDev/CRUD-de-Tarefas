import { randomUUID } from 'node:crypto'
import { Database } from './database.js'
import { buildRoutePath } from './utils/build-route-path.js'

const database = new Database()

function sendError(res, statusCode, message) {
  return res.writeHead(statusCode).end(JSON.stringify({ error: message }))
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

export const routes = [
  {
    method: 'GET',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { search, title, description } = req.query

      // ?search= busca em título OU descrição; ?title= e ?description= filtram campos específicos
      const filters =
        search || title || description
          ? { title: title ?? search, description: description ?? search }
          : null

      const tasks = database.select('tasks', filters)

      return res.end(JSON.stringify(tasks))
    },
  },
  {
    method: 'POST',
    path: buildRoutePath('/tasks'),
    handler: (req, res) => {
      const { title, description } = req.body ?? {}

      if (!isNonEmptyString(title) || !isNonEmptyString(description)) {
        return sendError(res, 400, 'Os campos "title" e "description" são obrigatórios.')
      }

      const now = new Date().toISOString()
      const task = {
        id: randomUUID(),
        title: title.trim(),
        description: description.trim(),
        completed_at: null,
        created_at: now,
        updated_at: now,
      }

      database.insert('tasks', task)

      return res.writeHead(201).end(JSON.stringify(task))
    },
  },
  {
    method: 'PUT',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params
      const { title, description } = req.body ?? {}

      if (title === undefined && description === undefined) {
        return sendError(res, 400, 'Informe "title" e/ou "description" para atualizar.')
      }

      if (
        (title !== undefined && !isNonEmptyString(title)) ||
        (description !== undefined && !isNonEmptyString(description))
      ) {
        return sendError(res, 400, '"title" e "description" devem ser textos não vazios.')
      }

      if (!database.findById('tasks', id)) {
        return sendError(res, 404, 'Tarefa não encontrada.')
      }

      const task = database.update('tasks', id, {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        updated_at: new Date().toISOString(),
      })

      return res.end(JSON.stringify(task))
    },
  },
  {
    method: 'DELETE',
    path: buildRoutePath('/tasks/:id'),
    handler: (req, res) => {
      const { id } = req.params

      if (!database.delete('tasks', id)) {
        return sendError(res, 404, 'Tarefa não encontrada.')
      }

      return res.writeHead(204).end()
    },
  },
  {
    method: 'PATCH',
    path: buildRoutePath('/tasks/:id/complete'),
    handler: (req, res) => {
      const { id } = req.params
      const task = database.findById('tasks', id)

      if (!task) {
        return sendError(res, 404, 'Tarefa não encontrada.')
      }

      // Alterna o estado: concluída <-> não concluída
      const now = new Date().toISOString()
      const updated = database.update('tasks', id, {
        completed_at: task.completed_at ? null : now,
        updated_at: now,
      })

      return res.end(JSON.stringify(updated))
    },
  },
]
