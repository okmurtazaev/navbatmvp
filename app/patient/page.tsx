'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

const doctors = [
  { id: 1, name: 'Терапевт', room: '1', prefix: 'A' },
  { id: 2, name: 'Педиатр', room: '2', prefix: 'B' },
  { id: 3, name: 'УЗИ', room: '3', prefix: 'C' },
]

export default function PatientPage() {
  const [doctorId, setDoctorId] = useState(1)
  const [ticket, setTicket] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function takeTicket() {
    setLoading(true)
    setError('')
    const { data, error } = await supabase.rpc('take_ticket_v2', { p_doctor_id: doctorId })
    setLoading(false)
    if (error) return setError(error.message)
    setTicket(data)
  }

  const doctor = doctors.find(d => d.id === doctorId)!

  return (
    <main className="wrap">
      <div className="card">
        <h1>Получить талон</h1>
        {!ticket ? (
          <>
            <p className="muted">Выберите врача.</p>
            <div className="doctor-list">
              {doctors.map(d => (
                <button key={d.id} className={`doctor-option ${doctorId === d.id ? 'active' : ''}`} onClick={() => setDoctorId(d.id)}>
                  <strong>{d.name}</strong><br />
                  <span className="muted">Кабинет {d.room}</span>
                </button>
              ))}
            </div>
            <div style={{height:16}} />
            <button className="button" onClick={takeTicket} disabled={loading}>
              {loading ? 'Получаем...' : 'Получить талон'}
            </button>
          </>
        ) : (
          <>
            <p className="status">{doctor.name} · кабинет {doctor.room}</p>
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
