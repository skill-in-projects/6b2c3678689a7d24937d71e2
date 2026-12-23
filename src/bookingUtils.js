// Shared helpers for showing bookings.
export const OWNER_KEY = 'catSitterOwner'

const STATUS_LABELS = {
  Waiting: 'Waiting to be confirmed',
}

export function statusLabel(status) {
  return STATUS_LABELS[status] ?? status
}

export function formatDate(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
