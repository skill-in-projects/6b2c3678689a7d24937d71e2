// Shared helpers for showing bookings.
export const OWNER_KEY = 'catSitterOwner'

const STATUS_LABELS = {
  waiting: 'Waiting in the queue',
  in_progress: 'Being checked',
  done: 'Confirmed',
  rejected: 'Not confirmed',
}

export function statusLabel(status) {
  return STATUS_LABELS[status] ?? status
}

export function isPending(status) {
  return status === 'waiting' || status === 'in_progress'
}

export function formatDate(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
