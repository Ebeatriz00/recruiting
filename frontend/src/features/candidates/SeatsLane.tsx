import { Seat } from '../requisitions/components/Seat'
import type { Candidate } from '../requisitions/types'

export function SeatsLane({ hired, headcount }: { hired: Candidate[]; headcount: number }) {
  return (
    <>
      <h3 className="px-1 pb-3 font-bold">
        Contratación{' '}
        <span className="font-normal">
          {hired.length} de {headcount}
        </span>
      </h3>
      <ul className="flex flex-wrap justify-center gap-x-2 gap-y-5">
        {Array.from({ length: headcount }, (_, index) => {
          const person = hired[index]
          return (
            <li key={person?.id ?? index} className="w-24 text-center text-sm">
              <Seat name={person?.fullName ?? null} />
              <p className="mt-1 font-semibold">{person?.fullName ?? 'Libre'}</p>
            </li>
          )
        })}
      </ul>
    </>
  )
}
