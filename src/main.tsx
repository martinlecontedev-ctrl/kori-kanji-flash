import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '@/routes/router'
import { db, ensureKanjiSeed } from '@/db/schema'
import './index.css'

const RESET_FLAG = 'kori.dbReset'

async function boot() {
  try {
    await ensureKanjiSeed()
  } catch (err) {
    console.error('[kori] DB init failed:', err)
    if (!sessionStorage.getItem(RESET_FLAG)) {
      sessionStorage.setItem(RESET_FLAG, '1')
      console.warn('[kori] Wiping local DB and reloading…')
      try {
        db.close()
        await db.delete()
      } catch (e) {
        console.error('[kori] DB delete failed:', e)
      }
      window.location.reload()
      return
    }
  }

  sessionStorage.removeItem(RESET_FLAG)

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

boot()
