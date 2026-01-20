
/**
 * AGENT PROMPT: FRONTEND ARCHITECT
 * Role: Application Entry Point & Environment Setup.
 * Goal: Initialize the React application and provide a clean mounting point.
 * Requirements:
 * 1. Ensure the root element exists before rendering.
 * 2. Use StrictMode for development best practices.
 * 3. Act as the bridge between the index.html and the React component tree.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
