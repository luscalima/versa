import type { Database } from '~~/server/infra/database/database'
import { NativeGeneratorAdapter } from '~~/server/infra/adapters/nativeGeneratorAdapter'
import { NativeHasherAdapter } from '~~/server/infra/adapters/nativeHasherAdapter'
import {
  NodemailerMailAdapter,
  type NodemailerMailAdapterConfig,
} from '~~/server/infra/adapters/nodemailerMailAdapter'
import { KnexActivationRepository } from '~~/server/infra/repositories/knexActivationRepository'
import { KnexDatabaseRepository } from '~~/server/infra/repositories/knexDatabaseRepository'
import { KnexSessionRepository } from '~~/server/infra/repositories/knexSessionRepository'
import { KnexUserRepository } from '~~/server/infra/repositories/knexUserRepository'
import type { ActivationRepository } from '~~/server/modules/activation/activationRepository'
import { ActivationService } from '~~/server/modules/activation/activationService'
import type { DatabaseRepository } from '~~/server/modules/database/databaseRepository'
import { DatabaseService } from '~~/server/modules/database/databaseService'
import type { GeneratorPort } from '~~/server/modules/generator/generatorPort'
import type { HasherPort } from '~~/server/modules/hasher/hasherPort'
import type { MailPort } from '~~/server/modules/mail/mailPort'
import type { SessionRepository } from '~~/server/modules/sessions/sessionRepository'
import { SessionService } from '~~/server/modules/sessions/sessionService'
import type { UserRepository } from '~~/server/modules/users/userRepository'
import { UserService } from '~~/server/modules/users/userService'

export interface AppContainer {
  adapters: {
    hasher: HasherPort
    generator: GeneratorPort
    mailer: MailPort
  }
  repositories: {
    users: UserRepository
    sessions: SessionRepository
    activations: ActivationRepository
    database: DatabaseRepository
  }
  services: {
    users: UserService
    sessions: SessionService
    activations: ActivationService
    database: DatabaseService
  }
}

export interface ContainerConfig {
  appUrl: string
  mail: NodemailerMailAdapterConfig & { from: string }
}

export interface CreateContainerDeps {
  db: Database
  config: ContainerConfig
}

export function createContainer({ db, config }: CreateContainerDeps): AppContainer {
  const hasher = new NativeHasherAdapter()
  const generator = new NativeGeneratorAdapter()
  const mailer = new NodemailerMailAdapter(config.mail)

  const userRepository = new KnexUserRepository(db)
  const sessionRepository = new KnexSessionRepository(db)
  const activationRepository = new KnexActivationRepository(db)
  const databaseRepository = new KnexDatabaseRepository(db)

  const userService = new UserService(userRepository, hasher)
  const sessionService = new SessionService(sessionRepository, userRepository, hasher, generator)
  const activationService = new ActivationService(activationRepository, mailer, {
    appUrl: config.appUrl,
    mailFrom: config.mail.from,
  })
  const databaseService = new DatabaseService(databaseRepository)

  return {
    adapters: {
      hasher,
      generator,
      mailer,
    },
    repositories: {
      users: userRepository,
      sessions: sessionRepository,
      activations: activationRepository,
      database: databaseRepository,
    },
    services: {
      users: userService,
      sessions: sessionService,
      activations: activationService,
      database: databaseService,
    },
  }
}
