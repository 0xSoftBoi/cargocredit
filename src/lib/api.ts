/**
 * What to tell a person when a form submission fails. Validation errors (4xx) carry the server's own message, which
 * names the field. Anything else says plainly that nothing was saved, instead of leaking an internal phrase such as
 * "waitlist API unavailable".
 */
export function submitErrorMessage(status: number, body: { error?: string } | null, what: string): string {
  if (status === 429) return 'Too many submissions from this connection. Please wait an hour and try again.'
  if (status >= 400 && status < 500 && body?.error) return body.error.charAt(0).toUpperCase() + body.error.slice(1) + '.'
  if (status === 503) return `${what} is temporarily offline, so nothing was saved. Please try again later.`
  return `Something went wrong on our side (error ${status}), so nothing was saved. Please try again.`
}
