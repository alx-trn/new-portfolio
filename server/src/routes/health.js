import { Router } from 'express'
import { query } from '../db.js'

const router = Router()

router.get('/health', async (request, response) => {
  try {
    await query('SELECT 1')
    response.json({ status: 'ok', database: 'ok' })
  } catch {
    response.status(503).json({ status: 'degraded', database: 'unreachable' })
  }
})

export default router
