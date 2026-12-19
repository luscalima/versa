import type { AppContainer } from '~~/server/composition/container'

export function useContainer(): AppContainer {
  return useNitroApp().container
}
