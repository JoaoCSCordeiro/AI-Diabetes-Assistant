import React from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './context/AuthContext'
import App from './components/domain/App'
import ErrorBoundary from './components/domain/ErrorBoundary'
import './styles.css'

const rootEl = document.getElementById('root') as HTMLElement
const root = createRoot(rootEl)
root.render(
  <ErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ErrorBoundary>
)
