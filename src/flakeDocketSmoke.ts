export const flakeDocketSmokeMarker = {
  repo: 'pulse_test',
  feature: 'pulse-flake-docket',
  createdFor: 'local-pr-run-smoke',
} as const;

export function formatFlakeDocketSmokeLabel(repo = flakeDocketSmokeMarker.repo): string {
  return `${repo}:${flakeDocketSmokeMarker.feature}:${flakeDocketSmokeMarker.createdFor}`;
}

