import { useCallback, useEffect, useState } from 'react'
import { readSetting, writeSetting, settingDefaults } from '../lib/settings'

type Namespace = keyof typeof settingDefaults
type SettingsForNamespace<N extends Namespace> = (typeof settingDefaults)[N]

/**
 * Read and write a single typed setting value.
 *
 * Provides optimistic updates: the UI reflects changes immediately while the
 * persistence happens asynchronously.
 */
export function useSetting<N extends Namespace, K extends keyof SettingsForNamespace<N>>(
  namespace: N,
  key: K,
): [SettingsForNamespace<N>[K], (value: SettingsForNamespace<N>[K]) => void, boolean] {
  const defaultValue = settingDefaults[namespace][key] as SettingsForNamespace<N>[K]
  const [value, setValue] = useState<SettingsForNamespace<N>[K]>(defaultValue)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    readSetting(namespace, key).then((v) => {
      if (!cancelled) {
        setValue(v)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [namespace, key])

  const update = useCallback(
    (newValue: SettingsForNamespace<N>[K]) => {
      setValue(newValue) // optimistic
      writeSetting(namespace, key, newValue).catch((e) => {
        console.error('Failed to persist setting', namespace, key, e)
      })
    },
    [namespace, key],
  )

  return [value, update, loading]
}
