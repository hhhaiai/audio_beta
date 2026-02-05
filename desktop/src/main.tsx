import React from 'react'
import ReactDOM from 'react-dom/client'
import { VoiceRoomScreen } from './screens/VoiceRoomScreen'

const root = document.getElementById('root')

if (root) {
  const rootElement = ReactDOM.createRoot(root)
  rootElement.render(
    <React.StrictMode>
      <VoiceRoomScreen />
    </React.StrictMode>
  )
}
