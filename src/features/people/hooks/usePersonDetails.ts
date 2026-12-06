import { useQuery } from '@tanstack/react-query'
import { tmdbPersonRepository } from '@/features/people/api/person.repository'

export const personKeys = {
  all: ['people'] as const,
  detail: (personId: number) => [...personKeys.all, 'detail', personId] as const,
  filmography: (personId: number) =>
    [...personKeys.all, 'filmography', personId] as const,
}

export function usePersonDetails(personId: number | null) {
  return useQuery({
    queryKey: personKeys.detail(personId ?? 0),
    queryFn: ({ signal }) =>
      tmdbPersonRepository.getPersonById(personId!, signal),
    enabled: personId !== null && personId > 0,
  })
}

export function usePersonFilmography(
  personId: number | null,
  isPersonLoaded = true,
) {
  return useQuery({
    queryKey: personKeys.filmography(personId ?? 0),
    queryFn: ({ signal }) =>
      tmdbPersonRepository.getPersonFilmography(personId!, signal),
    enabled: personId !== null && personId > 0 && isPersonLoaded,
  })
}
