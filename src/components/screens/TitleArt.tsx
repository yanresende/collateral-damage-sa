import { Fragment } from 'react'
import titleLayout from '../../data/titleLayout.json'
import { box } from '../office'

const FILES = import.meta.glob<string>('../../assets/title/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})

const getUrl = (file: string): string => FILES[`../../assets/title/${file}`]

/** The falling rain: a seamless tile, repeated twice each way, moved by one tile. */
function Rain({ z }: { z: number }) {
  return (
    <div className="title-rain-drift absolute inset-0 motion-reduce:hidden" style={{ zIndex: z }}>
      <div
        data-rain
        className="title-rain-fall h-[90rem] w-[160rem] [image-rendering:pixelated]"
        style={{
          backgroundImage: `url(${getUrl('chuva_loop.png')})`,
          backgroundSize: '80rem 45rem',
        }}
      />
    </div>
  )
}

/** The city at night: the author's layers, piled by `z`. Layers of light add to what is below. */
export function TitleArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 isolate overflow-clip">
      {titleLayout.map(({ id, file, x, y, width, height, z, isLight, animation }) => {
        const image = (className: string) => (
          <img
            src={getUrl(file)}
            alt=""
            draggable={false}
            data-layer={id}
            className={`max-w-none ${className}`}
            style={{
              ...box(x, y, width, height),
              zIndex: z,
              mixBlendMode: isLight ? 'plus-lighter' : undefined,
            }}
          />
        )
        // The still rain is only for who asks for less motion.
        if (id === 'chuva') {
          return (
            <Fragment key={id}>
              {image('motion-safe:hidden')}
              <Rain z={z} />
            </Fragment>
          )
        }
        const className = animation ? `title-${animation}` : ''
        return (
          <Fragment key={id}>
            {image(className)}
            {animation?.startsWith('rise') && image(`${className} title-echo motion-reduce:hidden`)}
          </Fragment>
        )
      })}
    </div>
  )
}
