import {
  buildTmdbImageUrl,
  mapMovieDto,
} from '@/features/movies/api/movie.mapper'
import type {
  FilmographyMovie,
  PersonDetails,
} from '@/features/people/model/person.types'
import type {
  TmdbPersonDetailsDto,
  TmdbPersonMovieCreditsDto,
} from './person.dto'

const MAX_FILMOGRAPHY_ITEMS = 24

export function mapPersonDetailsDto(dto: TmdbPersonDetailsDto): PersonDetails {
  return {
    id: dto.id,
    name: dto.name,
    biography: dto.biography.trim(),
    birthday: dto.birthday,
    deathday: dto.deathday,
    placeOfBirth: dto.place_of_birth,
    knownForDepartment: dto.known_for_department,
    profileUrl: buildTmdbImageUrl(dto.profile_path, 'w500'),
    popularity: dto.popularity,
  }
}

export function mapPersonFilmographyDto(
  dto: TmdbPersonMovieCreditsDto,
): FilmographyMovie[] {
  const byMovieId = new Map<number, FilmographyMovie>()

  for (const credit of dto.cast) {
    const character = credit.character?.trim() || ''
    const existing = byMovieId.get(credit.id)

    if (!existing) {
      byMovieId.set(credit.id, {
        ...mapMovieDto(credit),
        character,
      })
      continue
    }

    if (character) {
      const existingRoles = existing.character
        ? existing.character.split(' / ')
        : []
      if (!existingRoles.includes(character)) {
        existing.character = [...existingRoles, character].join(' / ')
      }
    }
  }

  return Array.from(byMovieId.values())
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, MAX_FILMOGRAPHY_ITEMS)
}
