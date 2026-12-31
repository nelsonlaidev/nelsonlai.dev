import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { UIProvider, useUITranslation } from '@nelsonlaidev/ui/components/ui-provider'
import { render, renderHook, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

test('Detent supplies English labels without a provider', () => {
  const { result } = renderHook(() => ({
    loading: useUITranslation('loading'),
    notifications: useUITranslation('notifications'),
    close: useUITranslation('close'),
    treeView: useUITranslation('treeView'),
    sidebarTitle: useUITranslation('sidebarTitle'),
    sidebarDescription: useUITranslation('sidebarDescription'),
    toggleSidebar: useUITranslation('toggleSidebar'),
  }))

  expect(result.current).toEqual({
    loading: 'Loading',
    notifications: 'Notifications',
    close: 'Close',
    treeView: 'Files',
    sidebarTitle: 'Navigation',
    sidebarDescription: 'Browse pages.',
    toggleSidebar: 'Toggle sidebar',
  })
})

test('partial translations inherit labels and respect explicit accessible names', () => {
  render(
    <UIProvider translations={{ close: 'Dismiss' }}>
      <Spinner />
      <UIProvider translations={{ loading: 'Loading projects' }}>
        <UIProvider translations={{ close: 'Cancel' }}>
          <Spinner />
          <Spinner aria-label='Saving' />
          <Spinner aria-hidden='true' />
        </UIProvider>
      </UIProvider>
    </UIProvider>,
  )

  expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  expect(screen.getByRole('status', { name: 'Loading projects' })).toBeInTheDocument()
  expect(screen.getByRole('status', { name: 'Saving' })).toBeInTheDocument()
  expect(screen.getAllByLabelText('Loading projects')).toHaveLength(1)
})
