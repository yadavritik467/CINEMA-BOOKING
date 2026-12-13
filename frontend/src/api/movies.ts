import api from '../interceptor/interceptor'
import type { Movie } from './screens'

export interface CreateMovieInput {
  screenId: number
  title: string
  description: string
  image: string
  duration: number
  showTime: string
}

export const listMovies = async (screenId?: number): Promise<Movie[]> => {
  const { data } = await api.get<{ movies: Movie[] }>(
    '/movies',
    screenId ? { params: { screenId } } : undefined
  )
  return data.movies
}

export const createMovie = async (input: CreateMovieInput): Promise<Movie> => {
  const { data } = await api.post<{ movie: Movie }>('/movies', input)
  return data.movie
}
