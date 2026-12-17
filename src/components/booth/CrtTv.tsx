import { OfficeSprite, OfficeText } from '../OfficeSprite'

/** Decorative in the MVP; live bulletins arrive in Act 2. */
export function CrtTv() {
  return (
    <>
      <OfficeSprite id="tv_aparelho" />
      <OfficeSprite id="tv_imagem" />
      <div className="absolute z-[21]">
        <OfficeText x={894} y={126} width={102} size={22} font="display" color="#fff" className="text-center">
          AO VIVO
        </OfficeText>
        <OfficeText x={897} y={317} size={25} color="#201608">
          Cidade calma. Por enquanto.
        </OfficeText>
        <OfficeText x={882} y={374} size={22} font="display" color="#d8d0c0">
          METRO TV
        </OfficeText>
      </div>
    </>
  )
}
