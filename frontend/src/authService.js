// Frontend boundary for the future authentication API. No credentials are stored or sent yet.
export async function loginCustomer() {
  await new Promise(resolve => window.setTimeout(resolve, 420))
  throw new Error('Secure sign-in is not connected yet. Please try again once customer authentication is available.')
}

export async function requestPasswordReset() {
  await new Promise(resolve => window.setTimeout(resolve, 420))
  return { status: 'request_recorded', emailSent: false }
}
