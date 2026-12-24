import { css } from '@detent/ui/css'

import { m } from '@/paraglide/messages'

export function SkipNav() {
  return (
    <a
      href='#main-content'
      className={css({
        zIndex: 'overlay',
        position: 'fixed',
        left: '4',
        top: '4',
        translate: '[0 -5rem]',
        borderRadius: 'md',
        borderWidth: '1px',
        paddingInline: '3',
        paddingBlock: '2',
        fontWeight: 'emphasis',
        backgroundColor: 'background',
        transitionDuration: 'normal',
        transitionProperty: 'transform, translate, scale, rotate',
        transitionTimingFunction: 'default',
        _focusVisible: { translate: '[0 0px]' },
      })}
    >
      {m.a11y_skip_to_content()}
    </a>
  )
}
