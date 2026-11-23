import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';
import { createAuthStub, testQueryClient } from './test/harness.tsx';

describe('App', () => {
  it('renders the clean-slate starter screen', async () => {
    const auth = createAuthStub();
    const queryClient = testQueryClient();

    render(<App auth={auth} queryClient={queryClient} />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Hestia' })).toBeInTheDocument();
    expect(screen.getByText(/Frontend reset complete/)).toBeInTheDocument();
  });
});
