import { SessionService } from '~~/server/modules/sessions/sessionService'
import { serializeSession, sessionResponseSchema } from '~~/server/modules/serialization/session'
import { z } from 'zod'

export const sessionSchema = z.object({
  email: z.string().email().trim(),
  password: z.string().nonempty().trim().min(8),
})

export default defineRouteHandler(async event => {
  const payload = await useValidateBody(
    event,
    sessionSchema,
    'User authentication validation failed.',
  )

  if (payload.isErr()) {
    return payload.error
  }

  const { services } = useContainer()
  const authResult = await services.sessions.authenticate(
    payload.value.email,
    payload.value.password,
  )

  if (authResult.isErr()) {
    return authResult.error
  }

  const sessionResult = await services.sessions.create(authResult.value.id)

  if (sessionResult.isErr()) {
    return sessionResult.error
  }

  const session = validateResponse(sessionResponseSchema, serializeSession(sessionResult.value))

  setResponseStatus(event, 201)
  setCookie(event, 'session_id', session.token, {
    httpOnly: true,
    path: '/',
    maxAge: SessionService.EXPIRATION_IN_MILLISECONDS / 1000,
    secure: import.meta.env.NODE_ENV === 'production',
  })

  return session
})
