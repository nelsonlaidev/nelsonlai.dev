import { Checkbox } from '@nelsonlaidev/ui/components/checkbox'
import { ColorField } from '@nelsonlaidev/ui/components/color-field'
import { FileDrop } from '@nelsonlaidev/ui/components/file-drop'
import { Logo } from '@nelsonlaidev/ui/components/logo'
import { Meter } from '@nelsonlaidev/ui/components/meter'
import { NumberField } from '@nelsonlaidev/ui/components/number-field'
import { Progress } from '@nelsonlaidev/ui/components/progress'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { expect, test, vi } from 'vitest'

test('file drop rejects an unsupported file and clears the error on a valid selection', async () => {
  const onFiles = vi.fn<(files: File[]) => void>()
  render(<FileDrop label='Choose a file' hint='PNG only' accept={{ 'image/png': ['.png'] }} onFiles={onFiles} />)

  const button = screen.getByRole('button', { name: 'Choose a file' })
  expect(button).toHaveAccessibleDescription('PNG only')
  const input = screen.getByLabelText('Choose a file')
  fireEvent.change(input, { target: { files: [new File(['text'], 'note.txt', { type: 'text/plain' })] } })
  expect(await screen.findByRole('alert')).toHaveTextContent('Choose one supported file.')
  expect(onFiles).not.toHaveBeenCalled()

  const image = new File(['test'], 'image.png', { type: 'image/png' })
  fireEvent.change(input, { target: { files: [image] } })
  await waitFor(() => {
    expect(onFiles).toHaveBeenCalledWith([image])
  })
  expect(screen.queryByRole('alert')).toBeNull()
})

test('color drafts expand shorthand and fall back to the controlled value on blur', () => {
  const onChange = vi.fn<(value: string) => void>()
  const { rerender } = render(<ColorField label='Ink' value='#111111' onChange={onChange} />)
  const text = screen.getByLabelText('Ink')
  fireEvent.change(text, { target: { value: 'f80' } })
  expect(onChange).toHaveBeenCalledWith('#ff8800')
  expect(text).toHaveValue('f80')
  rerender(<ColorField label='Ink' value='#ff8800' onChange={onChange} />)
  fireEvent.change(text, { target: { value: '#ff8z' } })
  expect(onChange).toHaveBeenCalledTimes(1)
  fireEvent.blur(text)
  expect(text).toHaveValue('#ff8800')
  fireEvent.change(screen.getByLabelText('Pick Ink'), { target: { value: '#123456' } })
  expect(onChange).toHaveBeenLastCalledWith('#123456')
})

test('number fields preserve empty strings, precise decimals, and native constraints', () => {
  const onChange = vi.fn<(value: string) => void>()
  render(<NumberField label='Width' name='width' unit='px' defaultValue='3' min={0} step='any' onChange={onChange} />)
  const field = screen.getByRole('spinbutton', { name: 'Width' })
  expect(field).toHaveAttribute('name', 'width')
  fireEvent.change(field, { target: { value: '' } })
  expect(onChange).toHaveBeenLastCalledWith('')
  fireEvent.change(field, { target: { value: '0.125' } })
  expect(onChange).toHaveBeenLastCalledWith('0.125')
  expect(field).toBeValid()
  fireEvent.change(field, { target: { value: '-1' } })
  expect(field).toBeInvalid()
})

test('mixed selection and read-only task lists keep checkbox semantics', () => {
  const onCheckedChange = vi.fn<NonNullable<React.ComponentProps<typeof Checkbox>['onCheckedChange']>>()
  const { rerender } = render(<Checkbox aria-label='Tasks' indeterminate onCheckedChange={onCheckedChange} />)
  const checkbox = screen.getByRole('checkbox', { name: 'Tasks' })
  expect(checkbox).toBePartiallyChecked()
  fireEvent.click(checkbox)
  expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything())
  rerender(<Checkbox aria-label='Tasks' disabled onCheckedChange={onCheckedChange} />)
  fireEvent.click(checkbox)
  expect(onCheckedChange).toHaveBeenCalledTimes(1)
})

test('progress keeps unknown totals distinct from zero and meters support live ref updates', () => {
  const meter = createRef<HTMLMeterElement>()
  render(
    <>
      <Progress aria-label='Preparing' />
      <Progress aria-label='Converting' max={3000} value={0} />
      <Meter ref={meter} aria-label='Level' max={1} />
    </>,
  )
  expect(screen.getByRole('progressbar', { name: 'Preparing' })).not.toHaveAttribute('value')
  expect(screen.getByRole('progressbar', { name: 'Converting' })).toHaveAttribute('value', '0')
  expect(meter.current).toBeInstanceOf(HTMLMeterElement)
  if (meter.current) meter.current.value = 0.75
  expect(screen.getByRole('meter')).toHaveAttribute('value', '0.75')
})

test('the mark is decorative by default and a named image when labeled', () => {
  const { rerender } = render(<Logo />)
  expect(screen.queryByRole('img')).toBeNull()
  rerender(<Logo aria-label='Nelson Lai' />)
  expect(screen.getByRole('img')).toHaveAttribute('fill', 'currentColor')
  rerender(<Logo aria-label='Nelson Lai' variant='dark' />)
  const logo = screen.getByRole('img', { name: 'Nelson Lai' })
  expect(logo).toHaveAttribute('viewBox', '10 0 34 24')
  expect(logo).toHaveAttribute('fill', 'white')
})
