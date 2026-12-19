import type { AppContainer } from '../composition/container'
import type { Database } from '../infra/database/database'

declare module 'nitropack/types' {
  interface NitroApp {
    database: Database
    container: AppContainer
  }
}
