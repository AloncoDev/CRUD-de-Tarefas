import fs from 'node:fs/promises'

const databasePath = new URL('../db.json', import.meta.url)

export class Database {
  #database = {}

  constructor() {
    fs.readFile(databasePath, 'utf8')
      .then((data) => {
        this.#database = JSON.parse(data)
      })
      .catch(() => {
        this.#persist()
      })
  }

  #persist() {
    fs.writeFile(databasePath, JSON.stringify(this.#database, null, 2))
  }

  select(table, search) {
    let data = this.#database[table] ?? []

    if (search) {
      const filters = Object.entries(search).filter(([, value]) => value)

      data = data.filter((row) =>
        filters.some(([key, value]) =>
          String(row[key] ?? '').toLowerCase().includes(String(value).toLowerCase()),
        ),
      )
    }

    return data
  }

  findById(table, id) {
    return (this.#database[table] ?? []).find((row) => row.id === id) ?? null
  }

  insert(table, data) {
    if (Array.isArray(this.#database[table])) {
      this.#database[table].push(data)
    } else {
      this.#database[table] = [data]
    }

    this.#persist()
    return data
  }

  update(table, id, data) {
    const rowIndex = (this.#database[table] ?? []).findIndex((row) => row.id === id)

    if (rowIndex === -1) return null

    this.#database[table][rowIndex] = { ...this.#database[table][rowIndex], ...data }
    this.#persist()

    return this.#database[table][rowIndex]
  }

  delete(table, id) {
    const rowIndex = (this.#database[table] ?? []).findIndex((row) => row.id === id)

    if (rowIndex === -1) return false

    this.#database[table].splice(rowIndex, 1)
    this.#persist()

    return true
  }
}
