import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'csv-parse'

const csvPath = path.resolve(process.argv[2] ?? 'tasks.csv')
const API_URL = process.env.API_URL ?? 'http://localhost:3333'

const parser = fs.createReadStream(csvPath).pipe(
  parse({
    delimiter: ',',
    columns: true, // usa a primeira linha como cabeçalho (title,description)
    skip_empty_lines: true,
    trim: true,
  }),
)

async function run() {
  let imported = 0
  let failed = 0

  // Itera linha a linha sobre a stream, sem carregar o arquivo inteiro na memória
  for await (const { title, description } of parser) {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    })

    if (response.ok) {
      imported++
      console.log(`OK    ${title}`)
    } else {
      failed++
      const { error } = await response.json().catch(() => ({}))
      console.log(`ERRO  ${title || '(sem título)'}: ${error ?? response.status}`)
    }
  }

  console.log(`\nImportação concluída: ${imported} importada(s), ${failed} com erro.`)
}

run().catch((error) => {
  console.error('Falha na importação:', error.message)
  process.exit(1)
})
