'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const doctors = [
  { id: 1, name: 'Терапевт', room: '1' },
  { id: 2, name: 'Педиатр', room: '2' },
  { id: 3, name: 'УЗИ', room: '3' },
]

function getDoctorIdFromUrl() {
  if (typeof window === 'undefined') return 1
  const params = new URLSearchParams(window.location.search)
  const id = Number(params.get('doctor') || 1)
  return doctors.some(d => d.id === id) ? id : 1
}

export default function DoctorPage() {
  const [doctorId, setDoctorId] = useState(1)
  const [current, setCurrent] = useState('—')
  const [message, setMessage] = useState('')

  const doctor = doctors.find(d => d.id === doctorId) || doctors[0]

  async function refresh(id = doctorId) {
    const { data } = await supabase
      .from('doctor_queue_state')
      .select('*')
      .eq('doctor_id', id)
      .single()

    setCurrent(data?.current_ticket || '—')
  }

  async function next() {
    setMessage('')
    const { data, error } = await supabase.rpc('call_next_v2', {
      p_doctor_id: doctor.id,
    })

    if (error) {
      setMessage(error.message)
      return
    }

    setCurrent(data || '—')

    if (!data) {
      setMessage('В очереди никого нет')
    }
  }

  async function repeat() {
    setMessage('')
    const { error } = await supabase.rpc('repeat_call_v2', {
      p_doctor_id: doctor.id,
    })

    if (error) {
      setMessage(error.message)
    }
  }

  useEffect(() => {
    const id = getDoctorIdFromUrl()
    setDoctorId(id)
    refresh(id)

    const ch = supabase
      .channel(`doctor-${id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'doctor_queue_state',
          filter: `doctor_id=eq.${id}`,
        },
        () => refresh(id)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(ch)
    }
  }, [])

  return (
    <main className="wrap">
      <div className="card">
        <h1>{doctor.name}</h1>
        <p className="muted">Кабинет {doctor.room}</p>

        <p className="status">Сейчас вызван</p>
        <div className="ticket">{current}</div>

        <div className="grid">
          <button className="button" onClick={next}>
            Вызвать следующего
          </button>

          <button className="button secondary" onClick={repeat}>
            Повторить вызов
          </button>
        </div>

        {message && <p>{message}</p>}
      </div>
    </main>
  )
}
