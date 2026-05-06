import { LinkSimple } from '@phosphor-icons/react'
import { type KeyboardEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'

interface URLInputProps {
  onSubmit: (url: string) => void
  isLoading?: boolean
}

export function URLInput({ onSubmit, isLoading }: URLInputProps) {
  const { t } = useTranslation()
  const [url, setUrl] = useState('')

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && url.trim()) {
      onSubmit(url.trim())
    }
  }

  return (
    <div className="relative">
      <LinkSimple
        size={16}
        weight="bold"
        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="url"
        placeholder={t('main.sidebar.urlPlaceholder')}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        className="pl-8"
      />
    </div>
  )
}
