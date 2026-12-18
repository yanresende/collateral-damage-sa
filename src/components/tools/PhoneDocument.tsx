import { useEffect, useState } from 'react'
import { playSound } from '../../audio/sounds'
import type { ClaimCase } from '../../types/game'
import { px } from '../office'

interface PhoneDocumentProps {
  claimCase: ClaimCase | null
}

/** Internal desk phone connected to the police precinct to verify B.O. numbers (Seção 9-A). */
export function PhoneDocument({ claimCase }: PhoneDocumentProps) {
  const report = claimCase?.form.policeReport ?? null
  const [status, setStatus] = useState<'idle' | 'holding' | 'answered'>('idle')

  useEffect(() => {
    setStatus('idle')
  }, [claimCase?.id])

  useEffect(() => {
    if (status !== 'holding') return
    const timer = window.setTimeout(() => {
      playSound('click')
      setStatus('answered')
    }, 800)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <article
      aria-label="Telefone Interno"
      className="border-outline bg-[#d8d1be] text-page-ink"
      style={{
        width: px(500),
        borderWidth: px(4),
        padding: px(20),
        boxShadow: `${px(12)} ${px(12)} 0 rgb(0 0 0 / 0.35)`,
      }}
    >
      <header
        className="flex items-center justify-between border-page-label"
        style={{ borderBottomWidth: px(3), paddingBottom: px(8) }}
      >
        <h2 className="font-display text-[#2e261c]" style={{ fontSize: px(36), lineHeight: 1 }}>
          TELEFONE INTERNO
        </h2>
        <span className="font-display text-[#3c6e8f]" style={{ fontSize: px(24), lineHeight: 1 }}>
          RAMAL 190
        </span>
      </header>

      <div style={{ marginTop: px(14), fontSize: px(27), lineHeight: px(30) }}>
        {!report ? (
          <p className="text-page-label">
            Nenhum B.O. declarado neste formulário. O telefone só precisa ser usado quando houver
            número de B.O.
          </p>
        ) : (
          <>
            <p>
              <strong>Segurado:</strong> {claimCase?.claimant.name}
            </p>
            <p style={{ marginTop: px(4) }}>
              <strong>B.O. declarado:</strong> {report.number}
            </p>

            {status === 'idle' && (
              <button
                type="button"
                onClick={() => {
                  playSound('toggle')
                  setStatus('holding')
                }}
                className="w-full border-outline bg-[#2d5a7b] font-display text-[#f3ead6] hover:brightness-110"
                style={{
                  marginTop: px(14),
                  padding: px(10),
                  borderWidth: px(3),
                  fontSize: px(28),
                  lineHeight: 1,
                }}
              >
                LIGAR PARA A DELEGACIA
              </button>
            )}

            {status === 'holding' && (
              <p
                className="border-page-label bg-[#efe9d8] italic text-page-label"
                style={{ marginTop: px(14), padding: px(12), borderWidth: px(2) }}
              >
                Delegacia Central — posição 2 na fila... ♪ (música de elevador) ♪
              </p>
            )}

            {status === 'answered' && (
              <div
                role="status"
                data-inspect="phone"
                className="border-outline"
                style={{
                  marginTop: px(14),
                  padding: px(12),
                  borderWidth: px(3),
                  backgroundColor: report.isValid ? '#dcefd9' : '#f2c6be',
                }}
              >
                <p
                  className="font-display"
                  style={{
                    fontSize: px(28),
                    lineHeight: 1,
                    color: report.isValid ? '#24683a' : '#a1251d',
                  }}
                >
                  {report.isValid ? 'B.O. CONFIRMADO' : 'B.O. NÃO ENCONTRADO'}
                </p>
                <p style={{ marginTop: px(8) }}>“{report.clerkNote}”</p>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  )
}
