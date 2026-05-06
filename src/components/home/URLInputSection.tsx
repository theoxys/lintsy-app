import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Logo from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface URLInputSectionProps {
  onSubmit: (url: string) => void
  isLoading?: boolean
}

export function URLInputSection({ onSubmit, isLoading }: URLInputSectionProps) {
  const { t } = useTranslation()
  const [url, setUrl] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (url.trim()) {
      onSubmit(url.trim())
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-3xl mx-auto">
      <Logo className="h-12 w-auto" />

      <form onSubmit={handleSubmit} className="flex gap-2 w-full">
        <Input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t('home.urlPlaceholder')}
          className="flex-1 h-12 border-gray-300"
          disabled={isLoading}
        />
        <Button type="submit" disabled={isLoading || !url.trim()} className="h-12 px-8 text-base">
          {t('home.loadPR')}
        </Button>
      </form>
    </div>
  )
}
