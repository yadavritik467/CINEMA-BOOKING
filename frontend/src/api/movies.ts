import api from '../interceptor/interceptor'
import type { Movie, ScreenName } from './screens'

export interface CreateMovieInput {
  screenId: number
  title: string
  description: string
  image: string
  duration: number
  showTime: string
}

export interface MovieSeat {
  id: number
  row: ScreenName
  number: number
  price: number
}

export interface MovieDetail {
  movie: Movie
  seats: MovieSeat[]
  bookedSeatIds: number[]
}

export const listMovies = async (screenId?: number): Promise<Movie[]> => {
  const { data } = await api.get<{ movies: Movie[] }>(
    '/movies',
    screenId ? { params: { screenId } } : undefined
  )
  return data.movies
}

export const getMovieDetail = async (movieId: number): Promise<MovieDetail> => {
  const { data } = await api.get<MovieDetail>(`/movies/${movieId}`)
  return data
}

export const createMovie = async (input: CreateMovieInput): Promise<Movie> => {
  const { data } = await api.post<{ movie: Movie }>('/movies', input)
  return data.movie
}
