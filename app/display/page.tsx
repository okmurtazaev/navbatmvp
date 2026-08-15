'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type State = { doctor_id:number; doctor_name:string; room:string; current_ticket:string|null }

export default function DisplayPage() {
  const [states, setStates] = useState<State[]>([])

  async function refresh() {
    const { data } = await supabase.from('doctor_queue_state').select('*').order('doctor_id')
    setStates((data || []) as State[])
  }

  useEffect(() => {
    refresh()
    const ch = supabase.channel('display-v2')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'doctor_queue_state' }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  return (
    <main className="display">
      <h1>Электронная очередь</h1>
      <div className="display-grid">
        {states.map(s => (
          <div className="display-card" key={s.doctor_id}>
            <div className="muted">{s.doctor_name}</div>
            <div className="display-ticket">{s.current_ticket || '—'}</div>
            <div className="room">Кабинет {s.room}</div>
          </div>
        ))}
      </div>
    </main>
  )
}
