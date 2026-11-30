# API de Tarefas (CRUD) + Importação CSV

API em Node.js puro (módulo `http`, sem framework), com persistência em `db.json`.

## Rodando

```bash
npm install
npm run dev          # http://localhost:3333
npm run import       # importa tasks.csv (com o servidor rodando)
npm run import -- outro-arquivo.csv
```

## Rotas

| Método | Rota                   | Descrição                                          |
|--------|------------------------|----------------------------------------------------|
| POST   | /tasks                 | Cria tarefa (`title`, `description` obrigatórios)  |
| GET    | /tasks                 | Lista; filtros `?search=`, `?title=`, `?description=` |
| PUT    | /tasks/:id             | Atualiza `title` e/ou `description`                |
| DELETE | /tasks/:id             | Remove tarefa                                      |
| PATCH  | /tasks/:id/complete    | Alterna concluída / não concluída                  |

Tarefa: `id`, `title`, `description`, `completed_at`, `created_at`, `updated_at`.
IDs inexistentes retornam `404`; corpo inválido retorna `400`.

## CSV

Formato esperado (primeira linha é o cabeçalho):

```csv
title,description
Task 01,Descrição da Task 01
```

O script lê o arquivo como stream com `csv-parse` e itera linha a linha com
`for await`, enviando um `POST /tasks` por linha, sem carregar o arquivo inteiro na memória.
