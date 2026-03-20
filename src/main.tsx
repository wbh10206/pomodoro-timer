import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MainLayout } from '@/pages/main-window/MainLayout'
import '@/styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MainLayout />
  </StrictMode>,
)
