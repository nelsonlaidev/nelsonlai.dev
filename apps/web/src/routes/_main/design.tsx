import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_main/design')({
  beforeLoad: ({ location }) => {
    throw redirect({ to: '/devices', hash: location.hash, statusCode: 301 })
  },
})
