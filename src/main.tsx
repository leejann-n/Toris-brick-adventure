import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { loadPixelFont } from './render/pixelFont'

// 글꼴을 미리 불러 둔다. 캔버스 글자는 로딩이 끝난 뒤에만 그린다.
void loadPixelFont()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
