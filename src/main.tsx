import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routes } from './routes'
import './index.css'

const root = document.getElementById('root')!
const app = <StrictMode><RouterProvider router={createBrowserRouter(routes)}/></StrictMode>
if (root.hasChildNodes() && location.pathname === '/') hydrateRoot(root, app)
else createRoot(root).render(app)
