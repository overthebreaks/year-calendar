import { useState, useEffect, useCallback } from 'react'
import { getEvents, saveEvent, deleteEvent as storageDelete } from '../lib/storage'

export function useEvents() {
  const [events, setEvents] = useState([])

  useEffect(() => {
    getEvents().then(setEvents)
  }, [])

  const addEvent = useCallback(async (event) => {
    setEvents(await saveEvent(event))
  }, [])

  const updateEvent = useCallback(async (event) => {
    setEvents(await saveEvent(event))
  }, [])

  const deleteEvent = useCallback(async (id) => {
    setEvents(await storageDelete(id))
  }, [])

  return { events, addEvent, updateEvent, deleteEvent }
}
