import { Router } from 'express'
import { query, queryOne } from '../../db.js'
import { notFound, parseId } from '../../utils/http.js'
import { validate } from '../../utils/validate.js'

/**
 * Crée les routes GET / POST / PUT / DELETE d'une table simple.
 *
 * @param {object} options
 * @param {string} options.path     Chemin de base, ex. « /categories ».
 * @param {string} options.table    Nom de la table MySQL.
 * @param {string} options.select   Colonnes renvoyées (avec alias éventuels).
 * @param {string} options.orderBy  Tri de la liste.
 * @param {object} options.schema   Schéma de validation (clés = champs JSON).
 * @param {object} options.columns  Correspondance champ JSON → colonne SQL.
 * @param {string} options.label    Nom affiché dans les erreurs.
 * @param {Function} [options.prepare] Transforme les données avant écriture.
 */
export function crudRouter({ path, table, select, orderBy, schema, columns, label, prepare = (data) => data }) {
  const router = Router()
  const findOne = (id) => queryOne(`SELECT ${select} FROM ${table} WHERE id = ?`, [id])

  router.get(path, async (request, response) => {
    response.json(await query(`SELECT ${select} FROM ${table} ORDER BY ${orderBy}`))
  })

  router.post(path, async (request, response) => {
    const data = prepare(validate(request.body, schema))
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
    const data = prepare(validate(request.body, schema, { partial: true }))
    const fields = Object.keys(data)
    if (fields.length > 0) {
      const result = await query(
        `UPDATE ${table} SET ${fields.map((field) => `${columns[field]} = ?`).join(', ')} WHERE id = ?`,
        [...fields.map((field) => data[field]), id],
      )
      if (result.affectedRows === 0) throw notFound(label)
    }
    const item = await findOne(id)
    if (!item) throw notFound(label)
    response.json(item)
  })

  router.delete(`${path}/:id`, async (request, response) => {
    const result = await query(`DELETE FROM ${table} WHERE id = ?`, [parseId(request.params.id)])
    if (result.affectedRows === 0) throw notFound(label)
    response.status(204).end()
  })

  return router
}
