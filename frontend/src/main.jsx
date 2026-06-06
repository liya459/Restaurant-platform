import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { useAuthStore } from './store'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// Log auth state changes to debug logout issue
const authStore = useAuthStore.getState()
useAuthStore.subscribe((newState) => {
  console.log('[Auth State Change]', {
    hasAccessToken: !!newState.accessToken,
    accessTokenPreview: newState.accessToken?.substring(0, 20) + '...',
    hasRefreshToken: !!newState.refreshToken,
    user: newState.user,
  })
})

// Normalize buttons: ensure any <button> without an explicit `type` is treated as `type="button"`.
// This prevents implicit `type="submit"` behavior inside forms which can cause accidental
// form submissions (and in this app, accidental API calls that trigger token refresh/logout).
function normalizeButtonTypes(scope = document) {
  try {
    scope.querySelectorAll('button:not([type])').forEach((b) => b.setAttribute('type', 'button'))
  } catch (err) {
    // defensive: if DOM isn't ready or environment doesn't support querySelectorAll, ignore
  }
}

// Run once on startup
normalizeButtonTypes(document)

// Watch for dynamically added buttons and normalize them as they appear
if (typeof MutationObserver !== 'undefined') {
  const mo = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.addedNodes && m.addedNodes.length) {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            // If a button node itself was added
            if (node.tagName === 'BUTTON' && !node.hasAttribute('type')) node.setAttribute('type', 'button')
            // Also normalize buttons within the subtree
            normalizeButtonTypes(node)
          }
        })
      }
    }
  })
  mo.observe(document.body, { childList: true, subtree: true })
}
