// @vitest-environment jsdom
// @feature Feedback Board (feedback-board)
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { BoardItem } from '@city-notes/core/feedback';
import { SuggestionCard } from './suggestion-card';

afterEach(cleanup);

const item = (over: Partial<BoardItem> = {}): BoardItem => ({
  id: '00000000-0000-4000-8000-000000000001',
  title: 'A title',
  body: null,
  displayName: null,
  roadmapStatus: 'open',
  ownerResponse: null,
  createdAt: '2026-11-30T10:00:00.000Z',
  votes: 0,
  ...over,
});

describe('SuggestionCard safe rendering', () => {
  it('shows a <script> body as literal text and never creates elements from it', () => {
    const body = '<script>window.hacked = true</script><img src=x onerror="alert(1)">';
    const { container } = render(
      <ul>
        <SuggestionCard item={item({ body, title: '<b>Bold?</b>' })} locale="en" />
      </ul>,
    );
    expect(screen.getByText(body)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '<b>Bold?</b>' })).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
    expect((window as unknown as { hacked?: boolean }).hacked).toBeUndefined();
  });

  it('does not turn URLs or Markdown into links', () => {
    const { container } = render(
      <ul>
        <SuggestionCard
          item={item({ body: 'See https://example.com and [a link](https://evil.example)' })}
          locale="en"
        />
      </ul>,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(screen.getByText(/\[a link\]\(https:\/\/evil\.example\)/)).toBeInTheDocument();
  });

  it('shows the Owner response, display name and roadmap status', () => {
    render(
      <ul>
        <SuggestionCard
          item={item({
            roadmapStatus: 'declined',
            ownerResponse: 'Out of scope.',
            displayName: 'Eleni',
          })}
          locale="el"
        />
      </ul>,
    );
    expect(screen.getByText('Out of scope.')).toBeInTheDocument();
    expect(screen.getByText(/από Eleni/)).toBeInTheDocument();
    expect(screen.getByText('Απορρίφθηκε')).toBeInTheDocument();
  });
});
