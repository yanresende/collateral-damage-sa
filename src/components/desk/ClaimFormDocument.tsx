import type { ReactNode } from 'react'
import { supers } from '../../data'
import type { ClaimCase } from '../../types/game'
import { formatDate, formatMoney } from '../format'
import { box, getPiece, px } from '../office'
import { OfficeText, PieceArt } from '../OfficeSprite'

const INK = '#2e261c'
const LABEL = '#6a5a40'

/** Position relative to the paper, in design pixels. */
function Field({ x, y, label, children }: { x: number; y: number; label: string; children: ReactNode }) {
  return (
    <div className="absolute whitespace-nowrap" style={{ left: px(x), top: px(y) }}>
      <dt style={{ fontSize: px(21), lineHeight: px(22), color: LABEL }}>{label}</dt>
      <dd style={{ fontSize: px(31), lineHeight: 1 }}>{children}</dd>
    </div>
  )
}

export function ClaimFormDocument({ claimCase }: { claimCase: ClaimCase }) {
  const { claimant, form } = claimCase
  const { incident } = form
  const { file, width, height } = getPiece('formulario')
  const claimedSuper = supers.find(({ id }) => id === form.claimedSuperId)

  return (
    <article className="relative text-page-ink" style={{ width: px(width), height: px(height) }}>
      <PieceArt file={file} />
      <OfficeText x={24} y={12} size={23} color={LABEL}>
        Metro Collateral Insurance
      </OfficeText>
      <h2
        className="font-display whitespace-nowrap"
        style={{ ...box(24, 34), fontSize: px(34), lineHeight: 1 }}
      >
        FORMULÁRIO DE SINISTRO
      </h2>
      <dl>
        <Field x={24} y={82} label="Segurado">
          {claimant.name}
        </Field>
        <Field x={324} y={82} label="Apólice">
          {form.policyNumber}
        </Field>
        <Field x={24} y={148} label="Data e hora">
          {formatDate(incident.date)} {incident.time}
        </Field>
        <Field x={324} y={148} label="Valor pedido">
          {formatMoney(form.claimedAmount)}
        </Field>
        <Field x={24} y={217} label="Local">
          {incident.district}, {incident.address}
        </Field>
        <Field x={24} y={286} label="Causador do dano">
          {claimedSuper?.name}
        </Field>
      </dl>
      <OfficeText x={24} y={356} size={21} color={LABEL}>
        Relato
      </OfficeText>
      <OfficeText x={24} y={380} width={556} size={29} leading={33} color={INK}>
        {form.description}
      </OfficeText>
      <footer>
        <OfficeText x={24} y={516} size={36} color="#2440a0">
          {form.isSigned && claimant.name}
        </OfficeText>
        <OfficeText x={24} y={562} size={20} color={LABEL}>
          Assinatura do segurado
        </OfficeText>
      </footer>
    </article>
  )
}
