import { pressData } from '../../data'
import type { PrintedStory } from '../../engine/newspaper'
import { ClaimantPortrait } from '../booth/ClaimantPortrait'
import { formatDate } from '../format'

interface NewspaperProps {
  /** ISO date, YYYY-MM-DD. */
  date: string
  /** The first one gets the front-page spot. */
  stories: PrintedStory[]
  /** The note and the ad at the foot of the page, on the days that have them. */
  smallPrint?: { note: string; classified: string }
}

export function Newspaper({ date, stories, smallPrint }: NewspaperProps) {
  const [lead, ...others] = stories

  return (
    <article className="flex h-[38rem] w-[40rem] flex-col bg-[#e4e0d4] p-7 text-ink paper-shadow">
      <header className="border-b-[0.25rem] border-double border-ink pb-3 text-center">
        <p className="font-pixel text-2xl leading-none">JORNAL DA CIDADE</p>
        <p className="mt-2.5 flex justify-between text-lg leading-none">
          <span>{formatDate(date)}</span>
          <span>Edição da manhã</span>
          <span>$1</span>
        </p>
      </header>
      <section className="mt-5">
        <h1 className="font-pixel text-lg leading-normal">{lead.headline}</h1>
        <div className="mt-3 flex gap-5">
          {lead.claimant && (
            <figure className="w-40 shrink-0">
              <div className="flex h-36 justify-center bg-[#8f8b80] grayscale">
                <ClaimantPortrait claimant={lead.claimant} />
              </div>
              <figcaption className="mt-1 text-base leading-none">{lead.claimant.name}</figcaption>
            </figure>
          )}
          <p className="text-2xl leading-tight">{lead.body}</p>
        </div>
      </section>
      {others.map(({ headline, body }) => (
        <section key={headline} className="mt-5 border-t-[0.125rem] border-ink pt-4">
          <h2 className="font-pixel text-xs leading-normal">{headline}</h2>
          <p className="mt-2 text-xl leading-tight">{body}</p>
        </section>
      ))}
      {smallPrint && (
        <footer className="mt-auto grid grid-cols-2 gap-5 border-t-[0.25rem] border-double border-ink pt-3">
          {[
            [pressData.notesTitle, smallPrint.note],
            [pressData.classifiedsTitle, smallPrint.classified],
          ].map(([title, text]) => (
            <section key={title}>
              <h2 className="font-pixel text-[0.625rem] leading-none">{title}</h2>
              <p className="mt-1.5 text-lg leading-none">{text}</p>
            </section>
          ))}
        </footer>
      )}
    </article>
  )
}
