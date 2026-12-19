import { can } from '~~/server/modules/authorization/authorization'
import { Permissions } from '~~/server/modules/authorization/permissions'
import { fullUserSchema, serializeFullUser } from '~~/server/modules/serialization/user'
import type { User } from '~~/server/modules/users/user'
import { z } from 'zod'

export const userSchema = z.object({
  username: z.string().nonempty().trim(),
  email: z.string().email().trim(),
  password: z.string().nonempty().trim().min(8),
  permissions: z.array(z.nativeEnum(Permissions)).optional(),
})

export default defineRouteHandler(async event => {
  const authorizationResult = can(Permissions.CREATE_USER, {
    subject: event.context.user,
    resource: event.context.user as unknown as User,
  })

  if (authorizationResult.isErr()) {
    return authorizationResult.error
  }

  const payload = await useValidateBody(event, userSchema, 'User creation validation failed.')

  if (payload.isErr()) {
    return payload.error
  }

  const { services } = useContainer()
  const userResult = await services.users.create(payload.value)

  if (userResult.isErr()) {
    return userResult.error
  }

  const activationResult = await services.activations.create(userResult.value)

  if (activationResult.isErr()) {
    return activationResult.error
  }

  await services.activations.sendNewUserEmail(userResult.value, activationResult.value)

  setResponseStatus(event, 201)

  return validateResponse(fullUserSchema, serializeFullUser(userResult.value))
})
