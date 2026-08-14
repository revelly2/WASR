import { redirect } from 'next/navigation'

/**
 * Root page — immediately redirects to the dashboard.
 * The middleware will handle the auth guard and redirect to /login if needed.
 */
export default function RootPage() {
  redirect('/dashboard')
}
