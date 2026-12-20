export function getLockSecondsRemaining(
  expiresAt: string,
  serverOffsetMs: number | null,
  now = Date.now(),
): number | null {
  const expiryTimestamp = Date.parse(expiresAt);

  if (
    !Number.isFinite(expiryTimestamp) ||
    serverOffsetMs === null ||
    !Number.isFinite(serverOffsetMs)
  ) {
    return null;
  }

  return Math.max(
    0,
    Math.ceil((expiryTimestamp - (now + serverOffsetMs)) / 1000),
  );
}

export function formatLockCountdown(seconds: number): string {
  const formatDigits = new Intl.NumberFormat("ar-EG", {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${formatDigits.format(minutes)}:${formatDigits.format(remainingSeconds)}`;
}
