import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import CargandoChunk from './components/CargandoChunk.jsx'
import { LanguageProvider } from './i18n/LanguageContext.jsx'
import { instalarCapturaErrores } from './utils/reportarError.js'
import { instalarParcheTraductor } from './utils/parcheTraductor.js'
import { instalarRecargaTrasDespliegue } from './utils/recargaTrasDespliegue.js'
import { instalarAvisoVersionNueva } from './utils/avisoVersionNueva.js'
import SelectorNombresGlobal from './components/SelectorNombresGlobal.jsx'
import CalculadoraGlobal from './calculadora/CalculadoraGlobal.jsx'
import CopiarGlobal from './copiar/CopiarGlobal.jsx'

// Registro de fallos de los usuarios (errores_web, panel 🐞 del admin)
instalarCapturaErrores();
// Traductor de Chrome + React: evita «removeChild … not a child of this node»
instalarParcheTraductor();
// Chunk de la versión anterior tras publicar → recargar una vez
instalarRecargaTrasDespliegue();
// Versión nueva descargándose (SW): avisar de que la página se recargará sola
instalarAvisoVersionNueva();
// When a new Service Worker takes control, reload the page so users get
// the latest bundles instead of the old cached version.
// Only when replacing an existing SW: on the first visit the SW claims the page
// (clientsClaim) and reloading there would throw away the modulepreloads already
// downloaded ("cross-world service worker resource mismatch" + "preloaded but not used").
if ('serviceWorker' in navigator) {
  let reloading = false;
  const habiaControlador = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (habiaControlador && !reloading) {
      reloading = true;
      window.location.reload();
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <Suspense fallback={<CargandoChunk />}>
        <App />
      </Suspense>
      {/* Nombres del grupo guardado en el dispositivo al tocar un campo «nombre» */}
      <SelectorNombresGlobal />
      {/* 🧮 Casio fx-82MS siempre a mano en Física y en Matemáticas */}
      <CalculadoraGlobal />
      {/* 📋 Copiar a Word, imagen o texto en Math World */}
      <CopiarGlobal />
    </LanguageProvider>
  </StrictMode>,
)
