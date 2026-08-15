export default function Home() {
  return (
    <main className="wrap">
      <div className="card">
        <h1>Navbat MVP</h1>
        <p>Тест электронной очереди.</p>
        <div className="grid">
          <a className="button" href="/patient">Пациент</a>
          <a className="button" href="/doctor">Врач</a>
          <a className="button" href="/display">Табло</a>
          <a className="button secondary" href="/admin">Админ</a>
        </div>
      </div>
    </main>
  )
}
