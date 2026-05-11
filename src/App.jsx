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
  const [news, setNews] = useState([])
  const [visibleCount, setVisibleCount] = useState(5)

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

      const nytRes = await fetch(
        `https://api.nytimes.com/svc/mostpopular/v2/viewed/1.json?api-key=${import.meta.env.VITE_NYT_KEY}`
      )
      const nytData = await nytRes.json()
      setNews(nytData.results || [])
      setVisibleCount(5)
    } catch (err) {
      console.error('Weather fetch failed', err)
      setSearchError(err?.message || 'Search failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="page-intro">
        <h1>Get the local weather and news</h1>
      </header>
      <form className="search-form" onSubmit={handleSearch}>
        <input
          className="search-input"
          type="text"
          value={city}
          onChange={e => setCity(e.target.value)}
          placeholder="Enter address, city, or zip"
        />
        <button className="search-button" type="submit">Search</button>
      </form>
      {loading && <p className="status-text">Loading...</p>}
      {searchError && <p className="status-text error-text">{searchError}</p>}
      {location && <p className="status-text">Found: {location.label} ({location.lat}, {location.lon})</p>}
      {currentWeather && (
        <WeatherSection
          current={currentWeather}
          hourly={hourlyForecast}
          daily={dailyForecast}
          cityName={location.label}
        />
      )}
      {news.length > 0 && (
        <section className="news-section">
          <h2>Top New York Times Articles</h2>
          <ul className="news-list">
            {news.slice(0, visibleCount).map((article) => (
              <li className="news-card" key={article.id}>
                <h3>{article.title}</h3>
                <p>{article.byline || 'By New York Times'}</p>
                {article.media?.[0]?.['media-metadata']?.length > 0 && (
                  <img
                    src={article.media[0]['media-metadata'][2]?.url || article.media[0]['media-metadata'][0]?.url}
                    alt={article.title}
                  />
                )}
                <p>{article.abstract}</p>
                <a href={article.url} target="_blank" rel="noreferrer">
                  Read the rest on NYT
                </a>
              </li>
            ))}
          </ul>
          {visibleCount < news.length && (
            <button type="button" onClick={() => setVisibleCount(prev => prev + 5)}>
              See more top articles
            </button>
          )}
        </section>
      )}
    </div>
  )
}