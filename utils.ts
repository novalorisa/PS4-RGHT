
export const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const calculateEarnings = (minutes: number, rate: number): number => {
  return Math.ceil((minutes / 60) * rate);
};

export const getTimeRemaining = (startTime: number, durationMinutes: number): number => {
  const endTime = startTime + durationMinutes * 60 * 1000;
  const now = Date.now();
  return Math.max(0, endTime - now);
};

export const formatDuration = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
