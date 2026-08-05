import { describe, expect, it } from 'vitest';

import { formatFlakeDocketSmokeLabel } from '../flakeDocketSmoke';

describe('flake docket smoke label from nested test', () => {
  it('formats a repo-specific docket label', () => {
    expect(formatFlakeDocketSmokeLabel('pulse_test')).toBe(
      'pulse_test:pulse-flake-docket:local-pr-run-smoke',
    );
  });
});
