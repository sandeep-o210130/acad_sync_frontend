import { createFileRoute } from '@tanstack/react-router'
import StudentDashboard from '../pages/Dashboard/StudentDashboard'

export const Route = createFileRoute('/me')({
  component: RouteComponent,
})

function RouteComponent() {
  return  <StudentDashboard />
}
