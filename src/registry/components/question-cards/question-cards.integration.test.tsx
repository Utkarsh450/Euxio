import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { QuestionCards } from './question-cards.component';
import type { QuestionCardsProps } from './question-cards.types';

const questions = [
  {
    id: 'place',
    title: 'Where to?',
    options: [
      { id: 'sea', label: 'Sea' },
      { id: 'city', label: 'City' },
    ],
  },
  {
    id: 'must',
    title: 'What must be there?',
    multiple: true,
    options: [
      { id: 'food', label: 'Food' },
      { id: 'music', label: 'Music' },
    ],
  },
];
function setup(onAnswer = vi.fn<QuestionCardsProps['onAnswer']>()) {
  return {
    onAnswer,
    ...render(<QuestionCards label="Trip" questions={questions} onAnswer={onAnswer} />),
  };
}
const button = (name: string) => screen.getByRole('button', { name });

describe('QuestionCards', () => {
  it('asks one after another and sends all answers', async () => {
    const { onAnswer } = setup();
    await userEvent.click(button('Next'));
    expect(screen.getByRole('status')).toHaveTextContent('Question 1 of 2');
    await userEvent.click(screen.getByRole('radio', { name: 'City' }));
    await userEvent.click(button('Next'));
    expect(screen.getByRole('status')).toHaveTextContent('Question 2 of 2: What must be there?');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Food' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Music' }));
    await userEvent.click(button('Send answers'));
    expect(onAnswer.mock.calls[0]?.[0]).toEqual({ place: ['city'], must: ['food', 'music'] });
    expect(await screen.findByText('Food, Music')).toBeInTheDocument();
  });

  it('answers with number keys and goes on with Enter', async () => {
    setup();
    button('Next').focus();
    await userEvent.keyboard('2');
    expect(screen.getByRole('radio', { name: 'City' })).toBeChecked();
    await userEvent.keyboard('{Enter}');
    expect(button('Send answers')).toHaveFocus();
    await userEvent.keyboard('1');
    expect(screen.getByRole('checkbox', { name: 'Food' })).toBeChecked();
  });

  it('keeps answers when you go back', async () => {
    setup();
    expect(button('Question 2')).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: 'Sea' }));
    await userEvent.click(button('Question 2'));
    await userEvent.click(button('Back'));
    expect(await screen.findByRole('radio', { name: 'Sea' })).toBeChecked();
  });

  it('says what went wrong and sends the same answers again', async () => {
    const onAnswer = vi
      .fn<QuestionCardsProps['onAnswer']>()
      .mockRejectedValueOnce(new Error('No connection.'))
      .mockResolvedValueOnce();
    setup(onAnswer);
    button('Next').focus();
    await userEvent.keyboard('1{Enter}2{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection.');
    await userEvent.click(button('Try again'));
    await waitFor(() => expect(button('Start again')).toBeInTheDocument());
    expect(onAnswer).toHaveBeenCalledTimes(2);
    await userEvent.click(button('Start again'));
    expect(await screen.findByRole('radio', { name: 'Sea' })).not.toBeChecked();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
