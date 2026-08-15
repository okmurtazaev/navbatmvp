'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '@/lib/supabase'

export default function AdminPage() {
  const [msg, setMsg] = useState('')
  const patientUrl = 'https://navbatmvp-j7e2.vercel.app/patient'

  async function reset() {
    const ok = confirm('Сбросить все очереди?')
    if (!ok) return
    const { error } = await supabase.rpc('reset_queue_v2')
    setMsg(error ? error.message : 'Все очереди сброшены')
  }

  return (
    <main className="wrap">
      <div className="card">
        <h1>Админка</h1>

        <div className="print-area">
          <h2>QR-код для пациентов</h2>
          <div className="qr-box">
            <QRCodeSVG value={patientUrl} size={260} />
          </div>
          <p className="small">{patientUrl}</p>
        </div>

        <button className="button secondary" onClick={() => window.print()}>Распечатать QR</button>

        <div className="section">
          <h2>Кабинеты врачей</h2>
          <div className="grid">
            <a className="button secondary" href="/doctor?doctor=1">Терапевт · кабинет 1</a>
            <a className="button secondary" href="/doctor?doctor=2">Педиатр · кабинет 2</a>
            <a className="button secondary" href="/doctor?doctor=3">УЗИ · кабинет 3</a>
          </div>
        </div>

        <div className="section">
          <button className="button danger" onClick={reset}>Сбросить все очереди</button>
          {msg && <p>{msg}</p>}
        </div>
      </div>
    </main>
  )
}
