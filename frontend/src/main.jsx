import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './components/domain/App'
import ErrorBoundary from './components/domain/ErrorBoundary'
import './Styles.css'

const rootEl = document.getElementById('root')
console.log('Mounting app into #root:', rootEl)
const root = createRoot(rootEl)
root.render(
	<ErrorBoundary>
		<App />
	</ErrorBoundary>
)
