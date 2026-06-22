import { useState, useCallback } from 'react'
import {
  getEvents,
  saveEvent,
  deleteEvent as storageDelete,
} from '../lib/storage'

export function useEvents() {
  const [events, setEvents] = useState(() => getEvents())

  const addEvent = useCallback((event) => {
    setEvents(saveEvent(event))
  }, [])

  const updateEvent = useCallback((event) => {
    setEvents(saveEvent(event))
  }, [])

  const deleteEvent = useCallback((id) => {
    setEvents(storageDelete(id))
  }, [])

  return { events, addEvent, updateEvent, deleteEvent }
}
