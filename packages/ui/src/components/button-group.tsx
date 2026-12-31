import { cn } from '@nelsonlaidev/ui/cn'

type ButtonGroupProps = React.ComponentProps<'fieldset'>

export function ButtonGroup(props: ButtonGroupProps) {
  const { className, ...rest } = props

  return (
    <fieldset
      data-slot='button-group'
      className={cn(
        'flex w-fit items-center *:not-first:-ms-px *:not-first:rounded-s-none *:not-last:rounded-e-none *:focus-visible:z-10',
        className,
      )}
      {...rest}
    />
  )
}
