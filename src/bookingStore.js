const prefix = 'atelier-mock-booking:'

export function createMockBooking({ tour, destination, departure, travelers, customer }) {
  const reference = `AV-${Date.now().toString().slice(-8)}`
  const record = {
    reference,
    status: 'pending',
    paymentStatus: 'not_started',
    paymentHistory: [],
    createdAt: new Date().toISOString(),
    customer: { name: customer.name.trim(), email: customer.email.trim(), phone: customer.phone.trim(), notes: customer.notes.trim() },
    tour: {
      slug: tour.slug,
      title: tour.title,
      destination: destination?.name ?? tour.destination,
      days: tour.days,
      departure,
      travelers,
      pricePerPerson: tour.price,
      totalPrice: tour.price * travelers,
      image: tour.image,
    },
  }
  window.sessionStorage.setItem(`${prefix}${reference}`, JSON.stringify(record))
  return record
}

export function getMockBooking(reference) {
  try {
    const saved = window.sessionStorage.getItem(`${prefix}${reference}`)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function getMockBookings() {
  try {
    return Object.keys(window.sessionStorage)
      .filter(key => key.startsWith(prefix))
      .map(key => {
        try { return JSON.parse(window.sessionStorage.getItem(key)) } catch { return null }
      })
      .filter(Boolean)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch {
    return []
  }
}

export function requestMockCancellation(reference) {
  const record = getMockBooking(reference)
  if (!record) throw new Error('This booking is not available in the current browser session.')
  if (!['pending', 'confirmed'].includes(record.status)) throw new Error('A cancellation request is not available for this booking status.')
  if (!record.tour?.departure || new Date(`${record.tour.departure}T12:00:00`) < new Date(new Date().toDateString())) throw new Error('A cancellation request is not available after the departure date.')
  if (record.cancellationRequest?.status === 'requested') throw new Error('A cancellation request has already been submitted for this booking.')
  const updated = { ...record, cancellationRequest: { status: 'requested', requestedAt: new Date().toISOString() } }
  window.sessionStorage.setItem(`${prefix}${reference}`, JSON.stringify(updated))
  return updated
}
