import { TRANSLATIONS } from '~/utils/translations'

type Translations = typeof TRANSLATIONS['fr']

/**
 * Reactive translations for the language currently selected in the store.
 */
export function useTranslations(): ComputedRef<Translations> {
  const store = useAppStore()
  return computed(() => store.t)
}
