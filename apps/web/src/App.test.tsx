import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';
import { createAuthStub, testQueryClient } from './test/harness.tsx';

describe('App', () => {
  it('mounts the application providers cleanly', () => {
    const auth = createAuthStub();
    const queryClient = testQueryClient();

    const { container } = render(<App auth={auth} queryClient={queryClient} />);
    expect(container).toBeDefined();
  });
});
