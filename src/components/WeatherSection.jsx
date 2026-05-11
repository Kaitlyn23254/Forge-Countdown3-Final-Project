export default function WeatherSection({ current, hourly, daily, cityName }) {
  if (!current || !daily) {
    return <div>No weather data available</div>
  }

  const temp = Math.round(current.main.temp)
  const feels = Math.round(current.main.feels_like)
  const description = current.weather[0].description
  const icon = current.weather[0].icon

  return (
    <div>
      <h2>{cityName}</h2>
      <div>
        <img src={`https://openweathermap.org/img/wn/${icon}@2x.png`} alt={description} />
        <span>{temp}°F, feels like {feels}°F</span>
        <p>{description}</p>
      </div>
      <div>
        {daily.map((daySlots, i) => {
          const temps = daySlots.map(s => s.main.temp)
          const high = Math.round(Math.max(...temps))
          const low = Math.round(Math.min(...temps))
          const dayIcon = daySlots[0].weather[0].icon
          const dt = daySlots[0].dt

          return (
            <div key={i}>
              <span>{i === 0 ? 'Today' : new Date(dt * 1000).toLocaleDateString()}</span>
              <img src={`https://openweathermap.org/img/wn/${dayIcon}.png`} alt="" />
              <span>{high}° / {low}°</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}