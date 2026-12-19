import type { ReactNode } from 'react'
import { supers } from '../../data'
import type { ClaimCase, IdCard } from '../../types/game'
import { formatDate, formatMoney } from '../format'
import { box, getClaimantPortraitUrl, getPiece, px } from '../office'
import { OfficeText, PieceArt } from '../OfficeSprite'
import { useGameStore } from '../../store/gameStore'
import { StampImprint } from './StampImprint'

const INK = '#2e261c'
const LABEL = '#6a5a40'

/** Position relative to the paper, in design pixels. */
function Field({
  x,
  y,
  label,
  inspect,
  children,
}: {
  x: number
  y: number
  label: string
  /** Its name in the inspection. */
  inspect: string
  children: ReactNode
}) {
  return (
    <div data-inspect={inspect} className="absolute whitespace-nowrap" style={{ left: px(x), top: px(y) }}>
      <dt style={{ fontSize: px(21), lineHeight: px(22), color: LABEL }}>{label}</dt>
      <dd style={{ fontSize: px(31), lineHeight: 1 }}>{children}</dd>
    </div>
  )
}

/** The villain's policy, stapled to the right edge of the form. */
function PolicySlip({ number, items }: { number: string; items: string[] }) {
  return (
    <aside
      aria-label="Apólice grampeada"
      data-inspect="policy"
      className="absolute bg-[#efe6c8] shadow-[0.25rem_0.25rem_0_rgba(0,0,0,0.3)]"
      style={{ left: px(548), top: px(70), width: px(250), padding: px(14), rotate: '3deg' }}
    >
      <span
        aria-hidden
        className="absolute bg-[#9aa2ab]"
        style={{ left: px(10), top: px(8), width: px(34), height: px(5) }}
      />
      <h3 className="font-display" style={{ fontSize: px(26), lineHeight: 1, marginTop: px(6), color: INK }}>
        APÓLICE {number}
      </h3>
      <p style={{ fontSize: px(19), lineHeight: 1.1, color: LABEL, marginTop: px(4) }}>Bens declarados</p>
      <ul style={{ marginTop: px(6), color: INK }}>
        {items.map((item) => (
          <li key={item} style={{ fontSize: px(26), lineHeight: px(28) }}>
            • {item}
          </li>
        ))}
      </ul>
    </aside>
  )
}

/** Retro Brazilian-style green ID card (RG) clipped to the right edge of the form from day 15. */
function IdCardSlip({ idCard }: { idCard: IdCard }) {
  return (
    <aside
      aria-label="Carteira de Identidade"
      data-inspect="id"
      className="absolute border-outline bg-[#cde3c8] shadow-[0.25rem_0.25rem_0_rgba(0,0,0,0.3)]"
      style={{
        left: px(548),
        top: px(110),
        width: px(276),
        padding: px(12),
        borderWidth: px(3),
        rotate: '2deg',
      }}
    >
      <span
        aria-hidden
        className="absolute bg-[#9aa2ab]"
        style={{ left: px(10), top: px(8), width: px(34), height: px(5) }}
      />
      <h3
        className="font-display text-[#1c4b2a]"
        style={{ fontSize: px(22), lineHeight: 1, marginTop: px(6) }}
      >
        CARTEIRA DE IDENTIDADE
      </h3>
      <p style={{ fontSize: px(18), lineHeight: 1.1, color: '#3b5c44', marginTop: px(2) }}>
        {idCard.rgNumber}
      </p>
      <div className="flex items-start" style={{ marginTop: px(8), gap: px(10) }}>
        <div
          className="shrink-0 overflow-hidden border-outline bg-[#e6dec8]"
          style={{ width: px(74), height: px(84), borderWidth: px(2) }}
        >
          <img
            src={getClaimantPortraitUrl(idCard.portraitId)}
            alt={`Foto do RG de ${idCard.name}`}
            draggable={false}
            className="size-full object-cover"
          />
        </div>
        <div className="min-w-0" style={{ color: INK }}>
          <p style={{ fontSize: px(17), lineHeight: 1, color: '#3b5c44' }}>Nome</p>
          <p className="font-display" style={{ fontSize: px(23), lineHeight: 1.05, marginTop: px(2) }}>
            {idCard.name}
          </p>
          <p style={{ fontSize: px(17), lineHeight: 1, color: '#3b5c44', marginTop: px(6) }}>
            Profissão
          </p>
          <p style={{ fontSize: px(20), lineHeight: 1.05, marginTop: px(2) }}>
            {idCard.occupation}
          </p>
        </div>
      </div>
    </aside>
  )
}

export function ClaimFormDocument({ claimCase }: { claimCase: ClaimCase }) {
  const { claimant, form } = claimCase
  const { incident } = form
  const { file, width, height } = getPiece('formulario')
  const claimedSuper = supers.find(({ id }) => id === form.claimedSuperId)
  const oldStamp = useGameStore(({ storyVerdicts }) => form.oldStampFrom && storyVerdicts[form.oldStampFrom])

  return (
    <article className="relative text-page-ink" style={{ width: px(width), height: px(height) }}>
      <PieceArt file={file} />
      {claimCase.isContaminated && (
        <div
          className="pointer-events-none absolute border-outline bg-[#35a832] font-display text-[#e8ffe6]"
          style={{
            top: px(16),
            right: px(20),
            padding: `${px(4)} ${px(10)}`,
            borderWidth: px(3),
            fontSize: px(22),
            lineHeight: 1,
            boxShadow: '0 0 0.75rem #52ff4a',
          }}
        >
          ☢ CONTAMINADO (LUVA)
        </div>
      )}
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
        <Field x={24} y={82} label="Segurado" inspect="form:name">
          {claimant.name}
        </Field>
        <Field x={324} y={82} label="Apólice" inspect="form:policy">
          {form.policyNumber}
        </Field>
        <Field x={24} y={148} label="Data e hora" inspect="form:when">
          {formatDate(incident.date)} {incident.time}
        </Field>
        <Field x={324} y={148} label="Valor pedido" inspect="form:amount">
          {formatMoney(form.claimedAmount)}
        </Field>
        <Field x={24} y={217} label="Local" inspect="form:place">
          {incident.district}, {incident.address}
        </Field>
        <Field x={24} y={286} label="Causador do dano" inspect="form:super">
          {claimedSuper?.name}
        </Field>
        {form.villainPolicy && (
          <Field x={324} y={286} label="Atividade na hora" inspect="form:activity">
            {form.villainPolicy.activity}
          </Field>
        )}
        {form.policeReport && (
          <Field x={324} y={286} label="B.O. Delegacia" inspect="form:police">
            {form.policeReport.number}
          </Field>
        )}
        {form.absurdFlag && (
          <Field x={324} y={286} label="Obs. fila" inspect="form:absurd">
            <span className="text-page-red">{form.absurdFlag}</span>
          </Field>
        )}
      </dl>
      {form.villainPolicy && <PolicySlip number={form.policyNumber} items={form.villainPolicy.declaredItems} />}
      {form.idCard && <IdCardSlip idCard={form.idCard} />}
      <OfficeText x={24} y={356} size={21} color={LABEL}>
        Relato
      </OfficeText>
      <OfficeText x={24} y={380} width={556} size={29} leading={33} color={INK}>
        {form.description}
      </OfficeText>
      {/* Areas for the inspection: the account, and the signature, written or not. */}
      <div data-inspect="form:account" style={box(18, 354, 564, 158)} />
      <div data-inspect="form:signature" style={box(18, 516, 330, 70)} />
      <footer>
        <OfficeText x={24} y={516} size={36} color="#2440a0">
          {form.isSigned && claimant.name}
        </OfficeText>
        <OfficeText x={24} y={562} size={20} color={LABEL}>
          Assinatura do segurado
        </OfficeText>
      </footer>
      {oldStamp && <StampImprint verdict={oldStamp} citedCode={null} x={79} y={88} isOld />}
    </article>
  )
}
