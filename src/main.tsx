import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { ToastProvider } from './components/Toast.tsx'
import Home from './pages/Home.tsx'

const SalonDemo = lazy(() => import('./demos/salon/SalonDemo.tsx'))
const ShopDemo = lazy(() => import('./demos/shop/ShopDemo.tsx'))
const MenuDemo = lazy(() => import('./demos/menu/MenuDemo.tsx'))
const EstateDemo = lazy(() => import('./demos/estate/EstateDemo.tsx'))
const ClinicDemo = lazy(() => import('./demos/clinic/ClinicDemo.tsx'))
const DashboardDemo = lazy(() => import('./demos/dashboard/DashboardDemo.tsx'))

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-400">
    Yükleniyor…
  </div>
)

const withSuspense = (el: React.ReactNode) => (
  <Suspense fallback={<Loading />}>{el}</Suspense>
)

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/salon', element: withSuspense(<SalonDemo />) },
  { path: '/shop', element: withSuspense(<ShopDemo />) },
  { path: '/menu', element: withSuspense(<MenuDemo />) },
  { path: '/emlak', element: withSuspense(<EstateDemo />) },
  { path: '/klinik', element: withSuspense(<ClinicDemo />) },
  { path: '/panel', element: withSuspense(<DashboardDemo />) },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  </StrictMode>,
)
