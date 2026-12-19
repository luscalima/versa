import { Permissions } from '~~/server/modules/authorization/permissions'
import {
  migrationRunSchema,
  serializeMigrationRun,
} from '~~/server/modules/serialization/migration'

export default defineRouteHandler(requirePermissions([Permissions.RUN_MIGRATION]), async event => {
  const { services } = useContainer()
  const result = await services.database.runMigrations()

  if (result.isErr()) {
    return result.error
  }

  const response = validateResponse(migrationRunSchema, serializeMigrationRun(result.value))

  setResponseStatus(event, response.completed.length > 0 ? 201 : 200)

  return response
})
