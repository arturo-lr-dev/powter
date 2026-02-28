import { useMutation, type UseMutationOptions } from '@tanstack/react-query'

export function useTauriMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: Omit<UseMutationOptions<TData, Error, TVariables>, 'mutationFn'>,
) {
  return useMutation<TData, Error, TVariables>({
    mutationFn,
    ...options,
  })
}
