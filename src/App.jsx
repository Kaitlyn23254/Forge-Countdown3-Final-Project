import { useState } from 'react'

export default function App() {
  const [city, setCity] = useState('')
  const [location, setLocation] = useState(null)  // to hold { lat, lon, label }
  const [loading, setLoading] = useState(false)
 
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
    setLoading(false)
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
    </div>
  )
}