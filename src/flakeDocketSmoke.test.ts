import { describe, expect, it } from 'vitest';

import { flakeDocketSmokeMarker, formatFlakeDocketSmokeLabel } from './flakeDocketSmoke';

describe('flake docket smoke marker', () => {
  it('formats a stable label for Pulse flake docket runs', () => {
    expect(flakeDocketSmokeMarker.feature).toBe('pulse-flake-docket');
    expect(formatFlakeDocketSmokeLabel()).toBe('pulse_test:pulse-flake-docket:local-pr-run-smoke');
  });
});
