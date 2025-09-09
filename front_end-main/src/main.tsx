import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import TanstackQueryClientProvider from './provider'
import { NotificationProvider } from './contexts/NotificationProvider'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <NotificationProvider>
      <TanstackQueryClientProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </TanstackQueryClientProvider>
    </NotificationProvider>
  </React.StrictMode>
)
