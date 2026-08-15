'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const doctors = [
  { id: 1, name: 'Терапевт', room: '1' },
  { id: 2, name: 'Педиатр', room: '2' },
  { id: 3, name: 'УЗИ', room: '3' },
]

export default function DoctorPage() {
  const params = useSearchParams()
  const doctorId = Number(params.get('doctor') || 1)
  const doctor = useMemo(() => doctors.find(d => d.id === doctorId) || doctors[0], [doctorId])
  const [current, setCurrent] = useState('—')
  const [message, setMessage] = useState('')

  async function refresh() {
    const { data } = await supabase.from('doctor_queue_state').select('*').eq('doctor_id', doctor.id).single()
    setCurrent(data?.current_ticket || '—')
  }

  async function next() {
    setMessage('')
    const { data, error } = await supabase.rpc('call_next_v2', { p_doctor_id: doctor.id })
    if (error) return setMessage(error.message)
    setCurrent(data || '—')
    if (!data) setMessage('В очереди никого нет')
  }

  async function repeat() {
    const { error } = await supabase.rpc('repeat_call_v2', { p_doctor_id: doctor.id })
    if (error) setMessage(error.message)
  }

  useEffect(() => {
    refresh()
    const ch = supabase.channel(`doctor-${doctor.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'doctor_queue_state', filter: `doctor_id=eq.${doctor.id}` }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [doctor.id])

  return (
    <main className="wrap">
      <div className="card">
        <h1>{doctor.name}</h1>
        <p className="muted">Кабинет {doctor.room}</p>
        <p className="status">Сейчас вызван</p>
        <div className="ticket">{current}</div>
        <div className="grid">
          <button className="button" onClick={next}>Вызвать следующего</button>
          <button className="button secondary" onClick={repeat}>Повторить вызов</button>
        </div>
        {message && <p>{message}</p>}
      </div>
    </main>
  )
}
