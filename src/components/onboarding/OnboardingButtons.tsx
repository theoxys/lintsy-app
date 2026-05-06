import { ArrowLeft, ArrowRight, Check } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

interface OnboardingButtonsProps {
  onBack?: () => void
  onNext: () => void
  isNextDisabled?: boolean
  isLastStep?: boolean
}

export function OnboardingButtons({
  onBack,
  onNext,
  isNextDisabled = false,
  isLastStep = false,
}: OnboardingButtonsProps) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center justify-between pt-4">
      {/* Botão Voltar */}
      {onBack ? (
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft size={18} className="mr-2" />
          {t('onboarding.buttons.back')}
        </Button>
      ) : (
        <div /> // Spacer para manter o próximo à direita
      )}

      {/* Botão Próximo/Concluir */}
      <Button onClick={onNext} disabled={isNextDisabled}>
        {isLastStep ? (
          <>
            {t('onboarding.buttons.finish')}
            <Check size={18} className="ml-2" />
          </>
        ) : (
          <>
            {t('onboarding.buttons.next')}
            <ArrowRight size={18} className="ml-2" />
          </>
        )}
      </Button>
    </div>
  )
}
