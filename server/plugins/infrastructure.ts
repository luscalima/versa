import { createContainer } from '../composition/container'
import { createDatabase } from '../infra/database/database'
import { createMigrationSource } from '../infra/database/migrations-source'
import { useAppUrl } from '../utils/useAppUrl'

export default defineNitroPlugin(async nitroApp => {
  const migrationSource = await createMigrationSource()
  const database = createDatabase({ migrationSource })
  const runtimeConfig = useRuntimeConfig()

  nitroApp.database = database
  nitroApp.container = createContainer({
    db: database,
    config: {
      appUrl: useAppUrl(),
      mail: runtimeConfig.mail,
    },
  })

  nitroApp.hooks.hookOnce('close', async () => {
    await database.destroy()
  })
})
