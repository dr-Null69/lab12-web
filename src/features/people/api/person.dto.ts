import type { TmdbMovieDto } from '@/features/movies/api/tmdb.dto'

export interface TmdbPersonDetailsDto {
  id: number
  name: string
  biography: string
  birthday: string | null
  deathday: string | null
  place_of_birth: string | null
  known_for_department: string
  profile_path: string | null
  popularity: number
}

export interface TmdbPersonCastCreditDto extends TmdbMovieDto {
  character?: string
}

export interface TmdbPersonMovieCreditsDto {
  id: number
  cast: TmdbPersonCastCreditDto[]
}
