import { css } from '@detent/ui/css'

import { m } from '@/paraglide/messages'

export function DirectoryStatus(props: { account: boolean; flagged: boolean | null }) {
  const { account, flagged } = props
  const visible = account ? m.admin_active : m.admin_published
  const hidden = account ? m.admin_suspended : m.admin_deleted

  return (
    <span
      data-flagged={flagged}
      className={css({
        display: 'inline-flex',
        gap: '2',
        alignItems: 'center',
        fontSize: 'admin.sm',
        fontWeight: 'emphasis',
        _before: { borderRadius: 'full', boxSize: '1.75', backgroundColor: 'positive', content: '""' },
        '&[data-flagged=true]': { color: 'copy', _before: { backgroundColor: 'warning', content: '""' } },
        '@media (width < 701px)': { fontSize: 'admin.xs' },
        '@media (width < 431px)': { gap: '1.25', fontSize: '[11px]' },
      })}
    >
      {flagged ? hidden() : visible()}
    </span>
  )
}
