import {
  type FullStatus,
  serializeStatusForRequester,
  type PublicStatus,
} from '~~/server/modules/serialization/status'

export type GetStatusResponse = PublicStatus | FullStatus

export default defineRouteHandler(async event => {
  const { services } = useContainer()
  const result = await services.database.getStatus()

  if (result.isErr()) {
    return result.error
  }

  const { schema, data } = serializeStatusForRequester(result.value, event.context.user)

  return validateResponse(schema, data)
})
