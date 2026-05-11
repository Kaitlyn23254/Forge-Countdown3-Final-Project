import { useState } from 'react'

export default function App() {
  const [city, setCity] = useState('')
  const [location, setLocation] = useState(null)  // to hold { lat, lon, label }
  const [loading, setLoading] = useState(false)
 
  const [currentWeather, setCurrentWeather] = useState(null)
  const [hourlyForecast, setHourlyForecast] = useState(null)
  const [dailyForecast, setDailyForecast] = useState(null)

  async function handleSearch(e) {
    e.preventDefault()
    setLoading(true)

    const res = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`
    )
    const data = await res.json()

    if (data.length === 0) {
      console.log('City not found')
      setLoading(false)
      return
    }

    const { lat, lon, name, state, country } = data[0]
    setLocation({ lat, lon, label: `${name}${state ? ', ' + state : ''}, ${country}` })

    try {
      const [currentRes, hourlyRes, dailyRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=imperial&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=imperial&cnt=8&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast/daily?lat=${lat}&lon=${lon}&units=imperial&cnt=7&appid=${import.meta.env.VITE_OPENWEATHER_KEY}`)
      ])

      const [current, hourly, daily] = await Promise.all([
        currentRes.json(),
        hourlyRes.json(),
        dailyRes.json()
      ])

      setCurrentWeather(current)
      setHourlyForecast(hourly.list)
      setDailyForecast(daily.list)
    } catch (err) {
      console.error('Weather fetch failed', err)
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
          placeholder="Enter a city"
        />
        <button type="submit">Search</button>
      </form>
      {loading && <p>Loading...</p>}
      {location && <p>Found: {location.label} ({location.lat}, {location.lon})</p>}
      {currentWeather && <pre>{JSON.stringify(currentWeather, null, 2)}</pre>}
    </div>
  )
}