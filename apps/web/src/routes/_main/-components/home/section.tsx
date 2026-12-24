import { css } from '@detent/ui/css'
import { Link } from '@tanstack/react-router'

export function Section(props: {
  id: 'projects' | 'blog' | 'about'
  title: string
  link?: string
  children: React.ReactNode
}) {
  const { id, title, link, children } = props

  return (
    <section
      id={id}
      className={css(
        {
          position: 'relative',
          borderTopWidth: '1px',
          paddingBottom: '[5.4rem]',
          paddingTop: '14',
          _before: {
            position: 'absolute',
            left: '0',
            top: '-1',
            width: 'px',
            height: '1.75',
            backgroundColor: 'var(--detail)',
            content: '""',
          },
          '@media (width < 1101px)': { paddingBottom: '16', paddingTop: '12' },
          _mobile: { paddingBottom: '14', paddingTop: '10' },
        },
        id === 'about' && {
          display: 'grid',
          alignItems: 'center',
          justifyContent: 'space-between',
          gridTemplateColumns: '50% 40%',
          _mobile: { gap: '8', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
        },
      )}
    >
      {link && (
        <div
          className={css({
            display: 'flex',
            gap: '4',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8',
            _mobile: { marginBottom: '6' },
            '@media (width < 561px)': { gap: '1.75' },
          })}
        >
          <h2
            className={css({
              textWrap: 'balance',
              fontSize: '[clamp(1.8rem, 2.45vw, 2.35rem)]',
              fontWeight: 'heading',
              letterSpacing: 'heading',
              lineHeight: 'heading',
              '@media (width < 561px)': { fontSize: '[1.58rem]' },
              '@media (width < 376px)': { fontSize: '[1.38rem]' },
            })}
          >
            {title}
          </h2>
          <Link
            to={id === 'projects' ? '/projects' : '/blog'}
            className={css({
              flexShrink: '0',
              borderBottomWidth: '1px',
              paddingTop: '1',
              color: 'copy',
              textWrap: 'balance',
              fontSize: '[.94rem]',
              fontWeight: 'emphasis',
              _hover: { borderColor: 'var(--orange)', color: 'foreground' },
              _mobile: { maxWidth: '[40%]' },
              '@media (width < 561px)': { fontSize: '[.88rem]' },
            })}
          >
            {link}
          </Link>
        </div>
      )}
      {children}
    </section>
  )
}
