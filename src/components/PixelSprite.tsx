export interface Sprite {
  /** One string per row, one character per pixel. Characters missing from the palette are transparent. */
  rows: string[]
  palette: Record<string, string>
}

/** The bare pixels, for use inside a larger SVG. */
export function SpritePixels({ rows, palette, x = 0, y = 0 }: Sprite & { x?: number; y?: number }) {
  return (
    <>
      {rows.flatMap((row, rowIndex) =>
        [...row].map((pixel, column) =>
          palette[pixel] ? (
            <rect
              key={`${column}-${rowIndex}`}
              x={x + column}
              y={y + rowIndex}
              width={1}
              height={1}
              fill={palette[pixel]}
            />
          ) : null,
        ),
      )}
    </>
  )
}

interface PixelSpriteProps extends Sprite {
  className?: string
  /** Omit for decorative sprites. */
  label?: string
}

/** Draws pixel art from text, without image files. */
export function PixelSprite({ rows, palette, className, label }: PixelSpriteProps) {
  return (
    <svg
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <SpritePixels rows={rows} palette={palette} />
    </svg>
  )
}
