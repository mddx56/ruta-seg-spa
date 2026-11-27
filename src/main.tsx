import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from 'react-hot-toast'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from "react-router-dom"
import './index.css'
// import 'leaflet/dist/leaflet.css'
import router from "./router"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import { captureTenantFromUrl } from '@/lib/tenant'


const queryClient = new QueryClient()

captureTenantFromUrl()

// Initialize auth store from localStorage
useAuthStore.getState().initialize()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme='light' storageKey='vite-ui-theme'>
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
