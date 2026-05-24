import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './app/App'
import { installMocks } from './mocks'
import './styles/globals.css'

// Demo mode: intercept network calls and serve in-memory data (no backend).
installMocks()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
