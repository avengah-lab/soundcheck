import { describe, expect, it, beforeAll } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App';
import { initUserStore } from './lib/storage/userStore';

beforeAll(async () => {
  window.scrollTo = () => {};
  await initUserStore();
});

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe('core phone flow', () => {
  it('Home → Lead vocals → Compression → card detail → close keeps the filter', async () => {
    const user = userEvent.setup();
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Mix reference' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Lead vocals/ }));
    expect(screen.getByRole('heading', { name: 'Lead vocals' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Compression' }));
    expect(screen.getByRole('button', { name: 'Compression' })).toHaveAttribute('aria-pressed', 'true');
    // essential values visible on the card itself (no modal needed)
    const card = screen.getByRole('article', { name: 'Vocal compression' });
    expect(within(card).getByText('3:1')).toBeInTheDocument();
    expect(within(card).getByText('Attack')).toBeInTheDocument();
    expect(within(card).getByText('Peak GR')).toBeInTheDocument();
    await user.click(within(card).getByRole('link', { name: 'View guide: Vocal compression' }));
    const dialog = screen.getByRole('dialog', { name: 'Vocal compression' });
    expect(within(dialog).getByRole('heading', { name: 'How to adjust' })).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { name: 'If it sounds wrong' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Compression' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('saved toggle appears on the Saved page', async () => {
    const user = userEvent.setup();
    renderAt('/source/kick');
    await user.click(screen.getByRole('button', { name: 'Save Kick drum punch' }));
    await user.click(screen.getAllByRole('link', { name: /Saved/ })[0]);
    expect(screen.getByRole('article', { name: 'Kick drum punch' })).toBeInTheDocument();
  });

  it('EQ chart has a text alternative', () => {
    renderAt('/source/kick');
    expect(screen.getAllByRole('img', { name: /Kick drum punch — illustrative EQ chart/ }).length).toBeGreaterThan(0);
  });

  it('console page: unverified model shows honest general guidance', async () => {
    const user = userEvent.setup();
    renderAt('/console/compressor');
    await user.selectOptions(screen.getByLabelText('Console'), 'yamaha-cl5');
    expect(screen.getAllByText(/General guidance/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Unverified draft steps for CL5/)).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Console'), 'midas-m32');
    expect(screen.getAllByText(/Checked against manufacturer manual/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Unverified draft steps/)).not.toBeInTheDocument();
  });

  it('library search finds pre-fader guidance', async () => {
    renderAt('/library?q=pre-fader');
    expect(await screen.findByRole('article', { name: 'Pre/post-fader sends' })).toBeInTheDocument();
  });
});
