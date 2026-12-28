export function formatDate(value, options = {}) {
  if (!value) return 'Tanggal belum tersedia';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Tanggal belum tersedia';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', ...options }).format(date);
}

export function formatDateTime(value) {
  if (!value) return 'Waktu belum tersedia';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Waktu belum tersedia';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short' }).format(date);
}
