'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function PatientPage() {
  const [ticket, setTicket] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function takeTicket() {
    setLoading(true); setError('')
    const { data, error } = await supabase.rpc('take_ticket')
    setLoading(false)
    if (error) return setError(error.message)
    setTicket(data)
  }

  return (
    <main className="wrap">
      <div className="card">
        <h1>Электронная очередь</h1>
        {!ticket ? (
          <>
            <p className="muted">Нажмите кнопку, чтобы получить талон.</p>
            <button className="button" onClick={takeTicket} disabled={loading}>
              {loading ? 'Получаем...' : 'Получить талон'}
            </button>
          </>
        ) : (
          <>
            <p className="status">Ваш номер</p>
            <div className="ticket">{ticket}</div>
            <p className="status muted">Ожидайте вызова на табло.</p>
          </>
        )}
        {error && <p>{error}</p>}
      </div>
    </main>
  )
}
