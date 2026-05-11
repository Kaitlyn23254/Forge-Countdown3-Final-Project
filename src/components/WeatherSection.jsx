export default function WeatherSection({ current, hourly, daily, cityName }) {
  if (!current || !daily) {
    return <div>No weather data available</div>
  }

  const sectionStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '12px',
    marginTop: '12px'
  }

  const temp = Math.round(current.main.temp)
  const feels = Math.round(current.main.feels_like)
  const description = current.weather[0].description
  const icon = current.weather[0].icon
  const nextDaySlots = daily[1] || []

  return (
    <div>
      <h2>{cityName}</h2>
      <div style={sectionStyle}>
        <h3>Current Weather</h3>
        <img src={`https://openweathermap.org/img/wn/${icon}@2x.png`} alt={description} />
        <div>
          <span>{temp}°F, feels like {feels}°F</span>
        </div>
        <p>{description}</p>
      </div>
      <div style={sectionStyle}>
        <h3>Next Day 3-Hour Forecast</h3>
        {nextDaySlots.length === 0 && <p>No next-day forecast available yet.</p>}
        {nextDaySlots.map((slot) => {
          const slotTime = new Date(slot.dt * 1000).toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit'
          })
          const slotTemp = Math.round(slot.main.temp)
          const slotIcon = slot.weather[0].icon
          const slotDescription = slot.weather[0].description

          return (
            <div key={slot.dt}>
              <span>{slotTime}</span>{' '}
              <img src={`https://openweathermap.org/img/wn/${slotIcon}.png`} alt={slotDescription} />{' '}
              <span>{slotTemp}°F</span>{' '}
              <span>{slotDescription}</span>
            </div>
          )
        })}
      </div>
      <div style={sectionStyle}>
        <h3>Next 5 Days</h3>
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