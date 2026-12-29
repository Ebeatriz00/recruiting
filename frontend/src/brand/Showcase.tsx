import { Seat } from '../features/requisitions/components/Seat'

const team = ['Valeria Ríos', 'Kevin Mendoza', 'Andrea López', null]

export function Showcase() {
  return (
    <ul aria-hidden="true" className="flex max-w-xl items-end gap-4 lg:gap-8">
      {team.map((name, index) => (
        <li key={index} className="flex-1">
          <Seat name={name} delay={index * 160} onDark />
        </li>
      ))}
    </ul>
  )
}
