'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AdminPage() {
  const [msg, setMsg] = useState('')

  async function reset() {
    const ok = confirm('Сбросить очередь? Все сегодняшние талоны будут удалены.')
    if (!ok) return
    const { error } = await supabase.rpc('reset_queue')
    setMsg(error ? error.message : 'Очередь сброшена')
  }

  return (
    <main className="wrap">
      <div className="card">
        <h1>Мини-админка</h1>
        <p className="muted">Пока здесь только сброс очереди.</p>
        <button className="button danger" onClick={reset}>Сбросить очередь</button>
        {msg && <p>{msg}</p>}
      </div>
    </main>
  )
}
