import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from 'react-hot-toast'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from "react-router-dom"
import './index.css'
import router from "./router"
import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryClient } from '@/lib/query-client'
import { useAuthStore } from '@/stores/auth-store'
import { captureTenantFromUrl } from '@/lib/tenant'
import { TenantBranding } from '@/components/tenant-branding'
import { startSessionKeeper } from '@/lib/session'


const queryClient = createQueryClient()

captureTenantFromUrl()

// Initialize auth store from localStorage
useAuthStore.getState().initialize()
startSessionKeeper()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TenantBranding />
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
