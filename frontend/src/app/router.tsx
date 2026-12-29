import { createBrowserRouter } from 'react-router'
import { RequireAuth } from '../features/auth/RequireAuth'
import { MainLayout } from '../layouts/MainLayout'
import { ApprovalsPage } from '../pages/ApprovalsPage'
import { HomePage } from '../pages/HomePage'
import { LoginPage } from '../pages/LoginPage'
import { NewRequisitionPage } from '../pages/NewRequisitionPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RequisitionDetailPage } from '../pages/RequisitionDetailPage'
import { RequisitionsPage } from '../pages/RequisitionsPage'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'vacancies', element: <RequisitionsPage /> },
          { path: 'vacancies/new', element: <NewRequisitionPage /> },
          { path: 'vacancies/:id', element: <RequisitionDetailPage /> },
          { path: 'approvals', element: <ApprovalsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
