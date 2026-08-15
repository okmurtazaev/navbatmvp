export default function Home() {
  return (
    <main className="wrap">
      <div className="card">
        <h1>Navbat MVP</h1>
        <p>Электронная очередь для клиники.</p>
        <div className="grid">
          <a className="button" href="/patient">Пациент</a>
          <a className="button" href="/doctor?doctor=1">Врач 1</a>
          <a className="button" href="/doctor?doctor=2">Врач 2</a>
          <a className="button" href="/doctor?doctor=3">Врач 3</a>
          <a className="button secondary" href="/display">Табло</a>
          <a className="button secondary" href="/admin">Админ</a>
        </div>
      </div>
    </main>
  )
}
