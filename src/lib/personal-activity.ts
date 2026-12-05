import type { Locale } from '@/i18n/config'

export const xProfile = 'https://x.com/aardaipek'

type SelectedPost = {
  href: `https://x.com/aardaipek/status/${string}`
  date: string
  text: string
  language: Locale
}

type SelectedRide = {
  href: `https://www.strava.com/activities/${string}`
  date: string
  title: string
  distanceKm: number
  movingMinutes: number
  photo?: { src: `/photos/${string}`; alt: string }
}

// Include only public posts and rides selected for the homepage.
export const selectedPosts: readonly SelectedPost[] = []
export const selectedRides: readonly SelectedRide[] = []
