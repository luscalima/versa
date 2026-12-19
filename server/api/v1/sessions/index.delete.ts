export default defineRouteHandler(async event => {
  const sessionId = getCookie(event, 'session_id')

  if (!sessionId) {
    return unauthorizedError({
      code: 'UNAUTHORIZED',
      message: 'Session is invalid or has expired',
    })
  }

  const { services } = useContainer()
  const sessionResult = await services.sessions.invalidate(sessionId)

  if (sessionResult.isErr()) {
    return sessionResult.error
  }

  setResponseStatus(event, 204)
  setCookie(event, 'session_id', '', {
    httpOnly: true,
    path: '/',
    maxAge: -1,
    secure: import.meta.env.NODE_ENV === 'production',
  })
})
