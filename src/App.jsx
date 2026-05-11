import { useState } from 'react'
import WeatherSection from './components/WeatherSection'

export default function App() {
  const [city, setCity] = useState('')
  const [location, setLocation] = useState(null)  // to hold { lat, lon, label }
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
 
  const [currentWeather, setCurrentWeather] = useState(null)
  const [hourlyForecast, setHourlyForecast] = useState(null)
  const [dailyForecast, setDailyForecast] = useState(null)

  //helper function grouping 3 hours of data into days for the daily forecast
  function groupByDay(slots) {
    if (!Array.isArray(slots)) return []
    const days = {}
    for (const slot of slots) {
      const day = new Date(slot.dt * 1000).toLocaleDateString()
      if (!days[day]) days[day] = []
      days[day].push(slot)
    }
    return Object.values(days)  // array of arrays, one per day
  }

  function isZipQuery(query) {
    return /^\d{5}(?:-\d{4})?(?:,\s*[A-Za-z]{2})?$/.test(query)
  }

  async function handleSearch(e) {
    e.preventDefault()
    const query = city.trim()
    if (!query) return

    setSearchError('')
    setLoading(true)
    setCurrentWeather(null)
    setHourlyForecast(null)
    setDailyForecast(null)
    setLocation(null)

    try {
      let lat
      let lon
      let label

      if (isZipQuery(query)) {
        const zipRes = await fetch(
          `https://api.openweathermap.org/geo/1.0/zip?zip=${encodeURIComponent(query)}&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`
        )

        if (zipRes.ok) {
          const zipData = await zipRes.json()
          lat = zipData.lat
          lon = zipData.lon
          label = `${zipData.name}, ${zipData.country}`
        }
      }

      if (lat == null || lon == null) {
        const geoRes = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=1&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`
        )
        const geoData = await geoRes.json()

        if (!Array.isArray(geoData) || geoData.length === 0) {
          throw new Error('No matching location found. Try city, address, or zip code.')
        }

        const geoLocation = geoData[0]
        lat = geoLocation.lat
        lon = geoLocation.lon
        label = `${geoLocation.name}${geoLocation.state ? ', ' + geoLocation.state : ''}, ${geoLocation.country}`
      }

      setLocation({ lat, lon, label })

      const [currentRes, hourlyRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=imperial&cnt=40&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`)
      ])

      const [current, hourly] = await Promise.all([
        currentRes.json(),
        hourlyRes.json()
      ])

      if (!currentRes.ok) {
        throw new Error(current?.message || 'Unable to fetch current weather.')
      }
      if (!hourlyRes.ok) {
        throw new Error(hourly?.message || 'Unable to fetch forecast weather.')
      }

      setCurrentWeather(current)
      setHourlyForecast(hourly.list)

      const grouped = groupByDay(hourly.list)
      setDailyForecast(grouped)
    } catch (err) {
      console.error('Weather fetch failed', err)
      setSearchError(err?.message || 'Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <form onSubmit={handleSearch}>
        <input
          type="text"
          value={city}
          onChange={e => setCity(e.target.value)}
          placeholder="Enter address, city, or zip"
        />
        <button type="submit">Search</button>
      </form>
      {loading && <p>Loading...</p>}
      {searchError && <p>{searchError}</p>}
      {location && <p>Found: {location.label} ({location.lat}, {location.lon})</p>}
      {currentWeather && (
        <WeatherSection
          current={currentWeather}
          hourly={hourlyForecast}
          daily={dailyForecast}
          cityName={location.label}
        />
      )}
    </div>
  )
}