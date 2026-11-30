import http from 'node:http'
import { json } from './middlewares/json.js'
import { routes } from './routes.js'
import { extractQueryParams } from './utils/extract-query-params.js'

const PORT = process.env.PORT ?? 3333

const server = http.createServer(async (req, res) => {
  const { method, url } = req

  await json(req, res)

  const route = routes.find((route) => route.method === method && route.path.test(url))

  if (!route) {
    return res.writeHead(404).end(JSON.stringify({ error: 'Rota não encontrada.' }))
  }

  const { query, ...params } = url.match(route.path).groups

  req.params = params
  req.query = query ? extractQueryParams(query.slice(1)) : {}

  try {
    return await route.handler(req, res)
  } catch (error) {
    console.error(error)
    return res.writeHead(500).end(JSON.stringify({ error: 'Erro interno do servidor.' }))
  }
})

server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`)
})
