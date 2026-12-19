import { Permissions } from '~~/server/modules/authorization/permissions'
import { fullUserSchema, serializeFullUser } from '~~/server/modules/serialization/user'
import { SessionService } from '~~/server/modules/sessions/sessionService'

export default defineRouteHandler(requirePermissions([Permissions.READ_SESSION]), async event => {
  const sessionId = getCookie(event, 'session_id')

  if (!sessionId) {
    return unauthorizedError({
      code: 'UNAUTHORIZED',
      message: 'Session is invalid or has expired',
    })
  }

  const { services } = useContainer()
  const sessionResult = await services.sessions.getValid(sessionId)

  if (sessionResult.isErr()) {
    return sessionResult.error
  }

  await services.sessions.renew(sessionResult.value.id)

  const userResult = await services.users.getById(sessionResult.value.userId)

  setCookie(event, 'session_id', sessionResult.value.token, {
    httpOnly: true,
    path: '/',
    maxAge: SessionService.EXPIRATION_IN_MILLISECONDS / 1000,
    secure: import.meta.env.NODE_ENV === 'production',
  })

  if (userResult.isErr()) {
    return userResult.error
  }

  return validateResponse(fullUserSchema, serializeFullUser(userResult.value))
})
