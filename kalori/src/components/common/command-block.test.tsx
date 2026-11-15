import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';
import { CommandBlock } from './command-block';

describe('CommandBlock', () => {
  it('copies the command and confirms it on the button', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    renderWithProviders(<CommandBlock id="install" command="npm install" />);

    fireEvent.click(screen.getByRole('button', { name: /copy command: npm install/i }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('npm install'));
    expect(await screen.findByRole('button', { name: /copied: npm install/i })).toBeInTheDocument();
  });

  it('renders the command as selectable monospace text', () => {
    renderWithProviders(<CommandBlock id="build" command="npm run build" />);

    expect(screen.getByText('npm run build')).toBeInTheDocument();
  });
});
