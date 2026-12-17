// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MarkdownResponse } from '@/components/ai/markdown-response';

describe('MarkdownResponse', () => {
  afterEach(() => cleanup());

  it('renders assistant markdown headings, lists, and fenced code blocks', () => {
    render(
      <MarkdownResponse
        content={[
          '### Launch plan',
          '',
          '1. Check billing',
          '2. Send invite',
          '',
          '```ts',
          'const ready = true;',
          '```',
        ].join('\n')}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Launch plan' })).toBeInTheDocument();
    expect(screen.getByText('Check billing')).toBeInTheDocument();
    expect(screen.getByText('Send invite')).toBeInTheDocument();
    expect(screen.getByText('ts')).toBeInTheDocument();
    const code = screen.getByText((_content, node) => node?.tagName === 'CODE' && node.textContent === 'const ready = true;');
    expect(code).toHaveClass('language-ts');
    expect(screen.getByText('const')).toHaveClass('text-accent');
  });

  it('copes with any code block label, every heading size and unclosed blocks', () => {
    render(<MarkdownResponse content={'# Title\n#### Detail\n```c++\nint x = 1;\n```\n```js title="a.js"\nlet y'} />);

    expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Detail' })).toBeInTheDocument();
    expect(screen.getByText('c++')).toBeInTheDocument();
    expect(screen.getByText('js')).toBeInTheDocument();
  });
});
