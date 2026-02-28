import { invoke } from '@tauri-apps/api/core'
import { useQuery, type UseQueryOptions } from '@tanstack/react-query'

/** Typed React Query wrapper for Tauri IPC commands. */
export function useTauriCommand<T>(
  command: string,
  args?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<T, Error>, 'queryKey' | 'queryFn'>,
) {
  return useQuery<T, Error>({
    queryKey: [command, args],
    queryFn: () => invoke<T>(command, args),
    ...options,
  })
}
