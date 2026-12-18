import { Router } from 'express'
import { query, queryOne } from '../../db.js'
import { notFound, parseId } from '../../utils/http.js'
import { validate } from '../../utils/validate.js'

export function crudRouter({ path, table, idColumn, select, orderBy, schema, columns, label }) {
  const router = Router()
  const findOne = (id) => queryOne(`SELECT ${select} FROM ${table} WHERE ${idColumn} = ?`, [id])

  router.get(path, async (request, response) => {
    response.json(await query(`SELECT ${select} FROM ${table} ORDER BY ${orderBy}`))
  })

  router.post(path, async (request, response) => {
    const data = validate(request.body, schema)
    const fields = Object.keys(data)
    const result = await query(
      `INSERT INTO ${table} (${fields.map((field) => columns[field]).join(', ')})
       VALUES (${fields.map(() => '?').join(', ')})`,
      fields.map((field) => data[field]),
    )
    response.status(201).json(await findOne(result.insertId))
  })

  router.put(`${path}/:id`, async (request, response) => {
    const id = parseId(request.params.id)
    const data = validate(request.body, schema, { partial: true })
    const fields = Object.keys(data)
    if (fields.length > 0) {
      const result = await query(
        `UPDATE ${table} SET ${fields.map((field) => `${columns[field]} = ?`).join(', ')} WHERE ${idColumn} = ?`,
        [...fields.map((field) => data[field]), id],
      )
      if (result.affectedRows === 0) throw notFound(label)
    }
    const item = await findOne(id)
    if (!item) throw notFound(label)
    response.json(item)
  })

  router.delete(`${path}/:id`, async (request, response) => {
    const result = await query(`DELETE FROM ${table} WHERE ${idColumn} = ?`, [parseId(request.params.id)])
    if (result.affectedRows === 0) throw notFound(label)
    response.status(204).end()
  })

  return router
}
