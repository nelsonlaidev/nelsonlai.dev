import { m } from '@/paraglide/messages'

export function DirectoryStatus(props: { account: boolean; flagged: boolean | null }) {
  const { account, flagged } = props
  const visible = account ? m.admin_active : m.admin_published
  const hidden = account ? m.admin_suspended : m.admin_deleted

  return (
    <span
      data-flagged={flagged}
      className='inline-flex items-center gap-2 text-[13px] font-[500] before:size-1.75 before:rounded-full before:bg-[#26a76d] data-[flagged=true]:text-link data-[flagged=true]:before:bg-[#e0754d] max-[701px]:text-[12px] max-[431px]:gap-1.25 max-[431px]:text-[11px]'
    >
      {flagged ? hidden() : visible()}
    </span>
  )
}
