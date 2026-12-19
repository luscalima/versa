import { serializeUserForRequester } from '~~/server/modules/serialization/user'

export default defineRouteHandler(async event => {
  const username = getRouterParam(event, 'username')!
  const { services } = useContainer()

  const result = await services.users.getByUsername(username)

  if (result.isErr()) {
    return result.error
  }

  const { schema, data } = serializeUserForRequester(result.value, event.context.user)

  setResponseStatus(event, 200)

  return validateResponse(schema, data)
})
