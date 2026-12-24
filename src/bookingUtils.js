// Shared helpers for showing bookings.
export const OWNER_KEY = 'catSitterOwner'

// The worker gives up after this many tries.
export const MAX_TRIES = 4

const STATUS_LABELS = {
  waiting: 'Waiting in the queue',
  in_progress: 'Being checked',
  done: 'Confirmed',
  rejected: 'Not confirmed',
  failed: 'Could not confirm',
}

// A booking that is waiting for its next try shows which try is coming next.
export function statusLabel(booking) {
  if (booking.status === 'retrying') {
    return `Trying again (${booking.attempts + 1} of ${MAX_TRIES})`
  }
  return STATUS_LABELS[booking.status] ?? booking.status
}

export function isPending(status) {
  return status === 'waiting' || status === 'in_progress' || status === 'retrying'
}

export function formatDate(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}
