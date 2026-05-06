import { useCallback, useEffect, useRef, useState } from 'react'
import { type BundledLanguage, createHighlighter, type Highlighter } from 'shiki'

// Map file extensions to shiki language identifiers
const extensionToLanguage: Record<string, BundledLanguage> = {
  ts: 'typescript',
  tsx: 'tsx',
  js: 'javascript',
  jsx: 'jsx',
  rs: 'rust',
  py: 'python',
  rb: 'ruby',
  go: 'go',
  java: 'java',
  kt: 'kotlin',
  swift: 'swift',
  c: 'c',
  cpp: 'cpp',
  h: 'c',
  hpp: 'cpp',
  cs: 'csharp',
  php: 'php',
  html: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  json: 'json',
  yaml: 'yaml',
  yml: 'yaml',
  xml: 'xml',
  md: 'markdown',
  sql: 'sql',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  dockerfile: 'dockerfile',
  toml: 'toml',
  vue: 'vue',
  svelte: 'svelte',
}

// Common languages to preload
const preloadLanguages: BundledLanguage[] = [
  'typescript',
  'tsx',
  'javascript',
  'jsx',
  'rust',
  'python',
  'json',
  'html',
  'css',
  'bash',
  'yaml',
  'markdown',
]

function getLanguageFromPath(filePath: string): BundledLanguage {
  const extension = filePath.split('.').pop()?.toLowerCase() || ''
  return extensionToLanguage[extension] || 'text'
}

// Global highlighter instance (singleton)
let highlighterInstance: Highlighter | null = null
let highlighterPromise: Promise<Highlighter> | null = null

async function getHighlighter(): Promise<Highlighter> {
  if (highlighterInstance) {
    return highlighterInstance
  }

  if (highlighterPromise) {
    return highlighterPromise
  }

  highlighterPromise = createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: preloadLanguages,
  }).then((h) => {
    highlighterInstance = h
    return h
  })

  return highlighterPromise
}

interface UseCodeHighlighterResult {
  isReady: boolean
  highlightLine: (code: string, filePath: string, theme: 'light' | 'dark') => string
}

export function useCodeHighlighter(): UseCodeHighlighterResult {
  const [isReady, setIsReady] = useState(!!highlighterInstance)
  const highlighterRef = useRef<Highlighter | null>(highlighterInstance)

  useEffect(() => {
    if (highlighterInstance) {
      highlighterRef.current = highlighterInstance
      setIsReady(true)
      return
    }

    getHighlighter().then((h) => {
      highlighterRef.current = h
      setIsReady(true)
    })
  }, [])

  const highlightLine = useCallback(
    (code: string, filePath: string, theme: 'light' | 'dark'): string => {
      if (!highlighterRef.current) {
        return escapeHtml(code)
      }

      const lang = getLanguageFromPath(filePath)
      const themeName = theme === 'dark' ? 'github-dark' : 'github-light'

      try {
        // Get tokens for the code
        const tokens = highlighterRef.current.codeToTokens(code, {
          lang,
          theme: themeName,
        })

        // Convert tokens to HTML spans
        const html = tokens.tokens
          .flat()
          .map((token) => {
            const color = token.color || 'inherit'
            const escapedContent = escapeHtml(token.content)
            return `<span style="color:${color}">${escapedContent}</span>`
          })
          .join('')

        return html
      } catch {
        // Fallback to plain text if language not supported
        return escapeHtml(code)
      }
    },
    []
  )

  return { isReady, highlightLine }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export { getLanguageFromPath }
