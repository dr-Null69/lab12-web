import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MovieReviewForm } from '@/features/reviews/ui/MovieReviewForm'

describe('MovieReviewForm', () => {
  it('shows Zod validation errors and blocks submission for invalid input', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<MovieReviewForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Заголовок відгуку'), 'Ок')
    await user.type(screen.getByLabelText('Текст відгуку'), 'Коротко')
    await user.click(screen.getByRole('button', { name: 'Зберегти відгук' }))

    expect(
      await screen.findByText('Заголовок має містити щонайменше 3 символи'),
    ).toBeInTheDocument()
    expect(
      await screen.findByText('Відгук має містити щонайменше 10 символів'),
    ).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits validated review values when form is valid', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<MovieReviewForm onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Оцінка 9 з 10' }))
    await user.type(
      screen.getByLabelText('Заголовок відгуку'),
      'Сильна наукова фантастика',
    )
    await user.type(
      screen.getByLabelText('Текст відгуку'),
      'Неймовірний саундтрек, операторська робота та темп розповіді.',
    )
    await user.click(screen.getByLabelText('Відгук містить спойлери'))
    await user.click(screen.getByRole('button', { name: 'Зберегти відгук' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      rating: 9,
      title: 'Сильна наукова фантастика',
      comment: 'Неймовірний саундтрек, операторська робота та темп розповіді.',
      watchedAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      hasSpoilers: true,
    })
  })

  it('disables form controls while pending', () => {
    render(<MovieReviewForm isPending onSubmit={vi.fn()} />)

    expect(screen.getByLabelText('Заголовок відгуку')).toBeDisabled()
    expect(screen.getByLabelText('Текст відгуку')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Зберегти відгук' })).toBeDisabled()
  })

  it('displays error banner and triggers onRetry when Retry button is clicked', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    render(
      <MovieReviewForm
        errorMessage="Помилка збереження відгуку"
        onSubmit={vi.fn()}
        onRetry={onRetry}
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Помилка збереження відгуку',
    )

    await user.click(screen.getByRole('button', { name: 'Повторити' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
