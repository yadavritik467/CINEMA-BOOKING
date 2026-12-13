import api from '../interceptor/interceptor'

export type ScreenName = 'A' | 'B' | 'C' | 'D'

export const SCREEN_NAMES: ScreenName[] = ['A', 'B', 'C', 'D']

export interface Seat {
  id: number
  row: ScreenName
  number: number
  price: number
}

export interface Movie {
  id: number
  screenId: number
  screen?: { id: number; name: ScreenName } | null
  title: string
  description: string
  image: string
  duration: number
  showTime: string
}

export interface Screen {
  id: number
  name: ScreenName
  seats: Seat[]
  movies: Movie[]
  bookedSeatIds?: number[]
}

export const listScreens = async (): Promise<Screen[]> => {
  const { data } = await api.get<{ screens: Screen[] }>('/screens')
  return data.screens
}

export const createScreen = async (name: ScreenName): Promise<Screen> => {
  const { data } = await api.post<{ screen: Screen }>('/screens', { name })
  return data.screen
}
