import DayGrid from './components/DayGrid'
import { useState } from 'react'

export default function App() {
  const [selectedDate, setSelectedDate] = useState(null)
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <DayGrid events={[]} selectedDate={selectedDate} onDayClick={setSelectedDate} />
    </div>
  )
}
