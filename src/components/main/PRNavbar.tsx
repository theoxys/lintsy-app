import { ArrowRight, Sparkle } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

export interface PRNavbarData {
  title: string
  number: number
  baseBranch: string
  headBranch: string
  additions: number
  deletions: number
  changedFiles: number
  commentsCount: number
}

interface PRNavbarProps {
  pr: PRNavbarData
  onAnalyze: () => void
  onSubmitReview: () => void
  isAnalyzing?: boolean
}

function LintsyLogo() {
  return (
    <svg
      width="80"
      height="23"
      viewBox="0 0 80 23"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Lintsy"
    >
      <path
        d="M8.24 16V5.6H9.96V14.52H14.68V16H8.24ZM17.76 16V8.16H19.4V16H17.76ZM18.58 7.24C18.3 7.24 18.06 7.14 17.86 6.94C17.66 6.74 17.56 6.5 17.56 6.22C17.56 5.94 17.66 5.7 17.86 5.5C18.06 5.3 18.3 5.2 18.58 5.2C18.86 5.2 19.1 5.3 19.3 5.5C19.5 5.7 19.6 5.94 19.6 6.22C19.6 6.5 19.5 6.74 19.3 6.94C19.1 7.14 18.86 7.24 18.58 7.24ZM24.2 16.16C23.36 16.16 22.64 15.97 22.04 15.59C21.44 15.21 20.99 14.68 20.69 14C20.39 13.32 20.24 12.53 20.24 11.64V11.48C20.24 10.59 20.39 9.81 20.69 9.14C20.99 8.47 21.44 7.95 22.04 7.58C22.64 7.21 23.36 7.02 24.2 7.02C24.88 7.02 25.49 7.15 26.03 7.41C26.57 7.67 27.01 8.05 27.35 8.55C27.69 9.05 27.86 9.65 27.86 10.35V11.14H26.22V10.5C26.22 9.94 26.04 9.5 25.68 9.18C25.32 8.86 24.82 8.7 24.18 8.7C23.52 8.7 23 8.92 22.62 9.36C22.24 9.8 22.05 10.41 22.05 11.19V11.89C22.05 12.67 22.24 13.28 22.62 13.72C23 14.16 23.52 14.38 24.18 14.38C24.82 14.38 25.32 14.22 25.68 13.9C26.04 13.58 26.22 13.14 26.22 12.58V12H27.86V12.72C27.86 13.42 27.69 14.03 27.35 14.54C27.01 15.05 26.57 15.44 26.03 15.71C25.49 15.98 24.88 16.11 24.2 16.11V16.16ZM30.8 16.16C30.36 16.16 29.99 16.02 29.69 15.74C29.39 15.46 29.24 15.11 29.24 14.69V8.16H30.88V14.2C30.88 14.36 30.93 14.49 31.03 14.59C31.13 14.69 31.26 14.74 31.42 14.74H32.64V16.16H30.8ZM28.54 9.56V8.16H32.64V9.56H28.54ZM35.02 16.16C34.58 16.16 34.21 16.02 33.91 15.74C33.61 15.46 33.46 15.11 33.46 14.69V10.91C33.46 10.49 33.61 10.14 33.91 9.86C34.21 9.58 34.58 9.44 35.02 9.44H38.98V7.22C38.98 7.06 38.93 6.93 38.83 6.83C38.73 6.73 38.6 6.68 38.44 6.68H36.22V5.26H38.62C39.06 5.26 39.43 5.4 39.73 5.68C40.03 5.96 40.18 6.31 40.18 6.73V16H38.62V10.82H35.22C35.06 10.82 34.93 10.87 34.83 10.97C34.73 11.07 34.68 11.2 34.68 11.36V14.2C34.68 14.36 34.73 14.49 34.83 14.59C34.93 14.69 35.06 14.74 35.22 14.74H37.44V16.16H35.02ZM41.32 16V14.6L45.48 10.2C45.76 9.9 45.9 9.6 45.9 9.3C45.9 8.98 45.79 8.72 45.57 8.52C45.35 8.32 45.06 8.22 44.7 8.22H42.16V6.8H44.9C45.72 6.8 46.38 7.03 46.88 7.49C47.38 7.95 47.63 8.57 47.63 9.35C47.63 9.81 47.52 10.22 47.3 10.58C47.08 10.94 46.74 11.34 46.28 11.78L43.1 15.14L43.9 14.58H47.94V16H41.32ZM49.18 22.28V20.88H51.58C51.74 20.88 51.87 20.83 51.97 20.73C52.07 20.63 52.12 20.5 52.12 20.34V15.14L51.1 14.08V11.46L52.12 10.4V8.16H53.76V10.62L52.92 11.46V14.08L53.76 14.92V20.54C53.76 20.96 53.61 21.31 53.31 21.59C53.01 21.87 52.64 22.01 52.2 22.01H49.18V22.28ZM55.68 22.28V20.88H58.08C58.24 20.88 58.37 20.83 58.47 20.73C58.57 20.63 58.62 20.5 58.62 20.34V8.16H60.26V20.54C60.26 20.96 60.11 21.31 59.81 21.59C59.51 21.87 59.14 22.01 58.7 22.01H55.68V22.28Z"
        fill="currentColor"
        className="text-foreground"
      />
      <circle cx="68" cy="11" r="10" fill="currentColor" className="text-primary" />
      <path
        d="M68 5L70 9.5H75L71 12.5L72.5 17L68 14L63.5 17L65 12.5L61 9.5H66L68 5Z"
        fill="white"
      />
    </svg>
  )
}

export function PRNavbar({ pr, onAnalyze, onSubmitReview, isAnalyzing }: PRNavbarProps) {
  const { t } = useTranslation()

  return (
    <header className="h-14 border-b bg-card px-3 flex items-center justify-between shrink-0">
      {/* Left: Logo + Branch Info */}
      <div className="flex items-center gap-3 min-w-0">
        <LintsyLogo />

        <div className="h-6 w-px bg-border" />

        <div className="flex items-center gap-3">
          <span className="font-medium text-sm text-foreground truncate max-w-40">
            {pr.headBranch}
          </span>
          <ArrowRight size={12} weight="bold" className="text-muted-foreground shrink-0" />
          <span className="font-medium text-sm text-foreground truncate max-w-20">
            {pr.baseBranch}
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <Button onClick={onAnalyze} disabled={isAnalyzing} className="gap-2">
          {isAnalyzing ? <Spinner size="xs" /> : <Sparkle size={14} weight="fill" />}
          {isAnalyzing ? t('main.navbar.analyzing') : t('main.navbar.analyzeWithAI')}
        </Button>
        <Button
          variant="secondary"
          onClick={onSubmitReview}
          className="bg-foreground text-background hover:bg-foreground/90"
        >
          {t('main.navbar.submitReview')}
        </Button>
      </div>
    </header>
  )
}
