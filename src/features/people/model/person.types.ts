import type { Movie } from '@/features/movies/model/movie.types'

export interface PersonDetails {
  id: number
  name: string
  biography: string
  birthday: string | null
  deathday: string | null
  placeOfBirth: string | null
  knownForDepartment: string
  profileUrl: string | null
  popularity: number
}

export interface FilmographyMovie extends Movie {
  character: string
}
