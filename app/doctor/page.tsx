'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function DoctorPage() {
  const [current, setCurrent] = useState<string>('—')
  const [room, setRoom] = useState('3')
  const [message, setMessage] = useState('')

  async function refresh() {
    const { data } = await supabase.from('queue_state').select('*').eq('id', 1).single()
    if (data?.current_ticket) setCurrent(data.current_ticket)
    if (data?.room) setRoom(data.room)
  }

  async function next() {
    setMessage('')
    const { data, error } = await supabase.rpc('call_next', { p_room: room })
    if (error) return setMessage(error.message)
    setCurrent(data || '—')
  }

  async function repeat() {
    await supabase.from('queue_state').update({ updated_at: new Date().toISOString() }).eq('id', 1)
  }

  useEffect(() => {
    refresh()
    const ch = supabase.channel('doctor-state')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue_state' }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  return (
    <main className="wrap">
      <div className="card">
        <h1>Кабинет врача</h1>
        <label>Кабинет</label>
        <input className="input" value={room} onChange={e => setRoom(e.target.value)} />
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
