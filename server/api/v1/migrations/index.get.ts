import { Permissions } from '~~/server/modules/authorization/permissions'
import {
  migrationListSchema,
  serializeMigrationList,
  type MigrationListResponse,
} from '~~/server/modules/serialization/migration'

export type GetMigrationsResponse = MigrationListResponse

export default defineRouteHandler(requirePermissions([Permissions.READ_MIGRATION]), async () => {
  const { services } = useContainer()
  const result = await services.database.listMigrations()

  if (result.isErr()) {
    return result.error
  }

  return validateResponse(migrationListSchema, serializeMigrationList(result.value))
})
