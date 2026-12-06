import type {
  FilmographyMovie,
  PersonDetails,
} from '@/features/people/model/person.types'
import { httpClient } from '@/shared/api/httpClient'
import type {
  TmdbPersonDetailsDto,
  TmdbPersonMovieCreditsDto,
} from './person.dto'
import { mapPersonDetailsDto, mapPersonFilmographyDto } from './person.mapper'

export interface PersonRepository {
  getPersonById: (
    personId: number,
    signal?: AbortSignal,
  ) => Promise<PersonDetails>
  getPersonFilmography: (
    personId: number,
    signal?: AbortSignal,
  ) => Promise<FilmographyMovie[]>
}

export const tmdbPersonRepository: PersonRepository = {
  async getPersonById(personId, signal) {
    const dto = await httpClient.get<TmdbPersonDetailsDto>(
      `/person/${personId}`,
      {
        signal,
        params: { language: 'uk-UA' },
      },
    )

    if (!dto.biography.trim()) {
      try {
        const fallbackDto = await httpClient.get<TmdbPersonDetailsDto>(
          `/person/${personId}`,
          {
            signal,
            params: { language: 'en-US' },
          },
        )
        if (fallbackDto.biography.trim()) {
          return mapPersonDetailsDto({
            ...dto,
            biography: fallbackDto.biography,
          })
        }
      } catch (error) {
        if (signal?.aborted) {
          throw error
        }
      }
    }

    return mapPersonDetailsDto(dto)
  },

  async getPersonFilmography(personId, signal) {
    const dto = await httpClient.get<TmdbPersonMovieCreditsDto>(
      `/person/${personId}/movie_credits`,
      {
        signal,
        params: { language: 'uk-UA' },
      },
    )
    return mapPersonFilmographyDto(dto)
  },
}
