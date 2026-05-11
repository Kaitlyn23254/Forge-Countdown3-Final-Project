import { useState } from 'react'

export default function App() {
  const [city, setCity] = useState('')

  function handleSearch(e) {
    e.preventDefault()  // stops the page from reloading
    console.log('Searching for:', city)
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
    </div>
  )
}