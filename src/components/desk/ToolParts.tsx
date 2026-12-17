import { box, getPiece, getSpriteUrl, px } from '../office'

export function ToolLabel({ isActive = false, children }: { isActive?: boolean; children: string }) {
  return (
    <span
      className={`absolute inset-x-0 text-center ${isActive ? 'text-[#ffb13a]' : 'text-[#f1e4c4]'}`}
      style={{ top: px(125), fontSize: px(25), lineHeight: 1 }}
    >
      {children}
    </span>
  )
}

/** Lights a tool up under the pointer, or for as long as it is in use. */
export function ToolGlow({ isOn }: { isOn: boolean }) {
  const { file, x, y, width, height } = getPiece('brilho_ferramenta')
  const firstTool = getPiece('ferramenta_interfone')
  return (
    <img
      src={getSpriteUrl(file)}
      alt=""
      draggable={false}
      className={`pointer-events-none max-w-none ${
        isOn ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
      }`}
      style={box(x - firstTool.x, y - firstTool.y, width, height)}
    />
  )
}
