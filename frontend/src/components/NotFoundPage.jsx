import { Link } from 'react-router-dom'
import Button from './Button.jsx'

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-mist px-6">
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-brand">404</p>
        <h1 className="mt-3 text-4xl font-bold text-ink">Page not found</h1>
        <Link className="mt-6 inline-flex" to="/"><Button>Back to store</Button></Link>
      </div>
    </main>
  )
}
