import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// 过滤地图瓦片加载错误日志
const originalConsoleError = console.error
console.error = function(...args) {
  const message = args[0]?.toString() || ''
  // 忽略地图瓦片加载错误
  if (message.includes('tile') || message.includes('maps') || message.includes('abort')) {
    return
  }
  originalConsoleError.apply(console, args)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
