// The holidays of the season, as kept in the Philippines.
const DAY = 86_400_000

/** Three Kings is kept on the Sunday that falls from 2 to 8 January. */
const threeKings = (year: number) => new Date(year, 0, 2 + ((7 - new Date(year, 0, 2).getDay()) % 7))
const on = (month: number, day: number) => (year: number) => new Date(year, month - 1, day)

const LIST = [
  { name: 'Christmas Eve', when: on(12, 24), about: 'Noche Buena: the family meal at midnight.' },
  { name: 'Christmas Day', when: on(12, 25), about: 'Visiting, aguinaldo and leftovers from Noche Buena.' },
  { name: 'Rizal Day', when: on(12, 30), about: 'The country remembers José Rizal. A regular holiday.' },
  { name: 'New Year’s Eve', when: on(12, 31), about: 'Media Noche, round fruits and a lot of noise at midnight.' },
  { name: 'New Year’s Day', when: on(1, 1), about: 'A fresh start, and a day to rest.' },
  { name: 'Three Kings', when: threeKings, about: 'The last day of the Christmas season.' },
]

export function holidays(now: Date) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return LIST.map(h => {
    const thisYear = h.when(today.getFullYear())
    const date = thisYear >= today ? thisYear : h.when(today.getFullYear() + 1)
    return { name: h.name, about: h.about, date, days: Math.round((date.getTime() - today.getTime()) / DAY) }
  }).sort((a, b) => a.days - b.days)
}
