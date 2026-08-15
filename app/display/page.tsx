'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function DisplayPage() {
  const [ticket, setTicket] = useState('—')
  const [room, setRoom] = useState('—')

  async function refresh() {
    const { data } = await supabase.from('queue_state').select('*').eq('id', 1).single()
    setTicket(data?.current_ticket || '—')
    setRoom(data?.room || '—')
  }

  useEffect(() => {
    refresh()
    const ch = supabase.channel('display-state')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'queue_state' }, refresh)
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [])

  return (
    <main className="display">
      <h1>Электронная очередь</h1>
      <div className="display-ticket">{ticket}</div>
      <div className="room">Кабинет {room}</div>
    </main>
  )
}
