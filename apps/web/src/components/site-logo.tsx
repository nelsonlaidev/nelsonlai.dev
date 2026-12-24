import { Logo } from '@detent/ui/components/logo'
import { css } from '@detent/ui/css'

export function SiteLogo() {
  return (
    <Logo
      aria-hidden='true'
      className={css({ aspectRatio: '[44/24]', width: '[2.78rem]', height: 'auto', _mobile: { width: '[2.4375rem]' } })}
    />
  )
}
