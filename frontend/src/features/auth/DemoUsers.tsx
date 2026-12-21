const demoUsers = [
  { email: 'user@demo.com', role: 'Reclutadora (vacantes y postulantes)' },
  { email: 'approver@demo.com', role: 'Aprueba Operaciones y Comercial' },
  { email: 'rosa@demo.com', role: 'Aprueba Finanzas y Tecnología' },
  { email: 'admin@demo.com', role: 'Administrador' },
]

export function DemoUsers() {
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
      <p className="mb-1 font-medium">Usuarios de prueba (contraseña Demo123!)</p>
      <ul>
        {demoUsers.map((user) => (
          <li key={user.email}>
            {user.email} · {user.role}
          </li>
        ))}
      </ul>
    </div>
  )
}
