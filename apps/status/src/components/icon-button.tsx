type IconButtonProps = {
  'aria-label': string
} & Omit<React.ComponentProps<'button'>, 'type' | 'className'>

export function IconButton(props: IconButtonProps) {
  return (
    <button
      type='button'
      className='-mr-2.5 grid size-10 place-items-center rounded-[9px] hover:bg-surface [&_svg]:max-w-5 [&_svg]:stroke-[1.7]'
      {...props}
    />
  )
}
