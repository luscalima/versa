import { AnonymousUser } from '~~/server/modules/users/user'

export default defineEventHandler(async event => {
  event.context.user = new AnonymousUser()

  const sessionId = getCookie(event, 'session_id')

  if (!sessionId) {
    return
  }

  try {
    const { services } = useContainer()
    const sessionResult = await services.sessions.getValid(sessionId)

    if (sessionResult.isErr()) {
      return
    }

    const userResult = await services.users.getById(sessionResult.value.userId)

    if (userResult.isErr()) {
      return
    }

    event.context.user = userResult.value
  } catch {
    event.context.user = new AnonymousUser()
  }
})
