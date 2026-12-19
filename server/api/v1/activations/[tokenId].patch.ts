import { z } from 'zod'
import {
  activationTokenSchema,
  serializeActivationToken,
} from '~~/server/modules/serialization/activation'

const activationTokenParamsSchema = z.object({
  tokenId: z.string().uuid(),
})

export default defineRouteHandler(async event => {
  const tokenId = getRouterParam(event, 'tokenId')

  if (!tokenId || tokenId === 'undefined') {
    return badRequestError({
      code: 'INVALID_ACTIVATION_TOKEN',
      message: 'Activation token is invalid',
    })
  }

  const params = await useValidateParams(
    event,
    activationTokenParamsSchema,
    'The provided token is invalid or expired.',
    'TOKEN_UNAVAILABLE',
  )

  if (params.isErr()) {
    return params.error
  }

  const { services } = useContainer()
  const activationResult = await services.activations.activate(params.value.tokenId)

  if (activationResult.isErr()) {
    return activationResult.error
  }

  setResponseStatus(event, 200)

  return validateResponse(activationTokenSchema, serializeActivationToken(activationResult.value))
})
