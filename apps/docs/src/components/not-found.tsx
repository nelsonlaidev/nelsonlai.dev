import { Link } from '@tanstack/react-router'

export function NotFound() {
  return (
    <main className='mx-auto grid min-h-svh max-w-lg content-center gap-6 p-8'>
      <h1 className='text-5xl font-heading tracking-display'>
        Page not found<span className='text-signal'>.</span>
      </h1>
      <Link to='/$' params={{ _splat: '' }} className='underline'>
        Return to Detent
      </Link>
    </main>
  )
}
