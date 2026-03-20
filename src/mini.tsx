import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MiniLayout } from '@/pages/mini-window/MiniLayout'
import '@/styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MiniLayout />
  </StrictMode>,
)
