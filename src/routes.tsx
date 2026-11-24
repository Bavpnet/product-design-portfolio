import type { RouteObject } from 'react-router-dom'
import App from './App'
import HomePage from './pages/HomePage'
import CasePage from './pages/CasePage'
import ResumePage from './pages/ResumePage'

export const routes: RouteObject[] = [{
  element: <App/>,
  children: [
    { path: '/', element: <HomePage/> },
    { path: '/cases/:slug', element: <CasePage/> },
    { path: '/resume', element: <ResumePage/> },
    { path: '*', element: <CasePage/> },
  ],
}]
