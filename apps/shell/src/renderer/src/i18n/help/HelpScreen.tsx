import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Markdown } from '@genoffice/ui'
import {
  HELP_GROUPS,
  HELP_TOPICS,
  helpBody,
  helpHasBody,
  helpImage,
  initialHelpTopic,
  searchTopics,
} from './help-registry'
import { useI18n } from '../../locale'
import { groupTitle, topicTitle } from './help-titles'
// travels with the lazy chunk: this screen's styles are only wanted on this tab
import './help.css'

const MONGOLIAN_SCRIPT = /\p{Script=Mongolian}/u

/**
 * The in-app manual (issue #1520): sidebar topic list with full-text search
 * over a markdown body per topic. Rendered by the shell renderer when the
 * view is loaded at ?mode=help (the Help tab / F1 / Help menu).
 *
 * Every one of the 22 locales has its own body, title and figure set; a
 * locale with no body of its own falls back to English rather than showing a
 * gap, and the registry keeps the count visible either way.
 *
 * Interactive bits: `[label](help://topic-id)` links in topic bodies jump to
 * another topic (the shared Markdown renderer's nav hook); ArrowUp/ArrowDown
 * walk the sidebar, `/` focuses search; the in-page table of contents is built
 * from the body's `##` headings and scrolls to them by index.
 */
export function HelpScreen(): React.ReactElement {
  const { t, lang } = useI18n()
  // the help tab has no locale of its own: it renders in the shell's UI language.
  // `lang` is the shell's own `Lang`, which is the short code every lookup here
  // keys on — `zh`, `ja`, `zh-TW`. `document.documentElement.lang` is the BCP-47
  // tag instead (`zh-CN`, `ja-JP`), and handing that to a table keyed by short
  // codes silently misses every row, so the screen showed English titles over a
  // body in whatever language matched `startsWith('zh')`.
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState(() => initialHelpTopic(location.search))
  // Bodies are separate chunks, so both the article and the search results are
  // state that arrives rather than values computed during render. Each load
  // carries a generation so a slower one cannot land over a newer answer.
  const [hits, setHits] = useState<Set<string>>(() => new Set(HELP_TOPICS.map((t) => t.id)))
  const [loaded, setLoaded] = useState<{
    topicId: string
    requestedLang: string
    text: string | null
  } | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  const active = HELP_TOPICS.find((t) => t.id === activeId) ?? null
  const englishFallback = active !== null && lang !== 'en' && !helpHasBody(active.id, lang)
  const articleLang = englishFallback ? 'en' : lang
  const verticalArticle = articleLang === 'mn-Mong'
  const tocTitle = t('helpOnThisPage')
  // Metadata changes synchronously, but a new body chunk arrives later. Never
  // display a previous locale or topic under the current article's metadata.
  const raw = loaded?.topicId === activeId && loaded.requestedLang === lang ? loaded.text : null
  // the article header already renders the title; drop the body's own `# ` line
  const body = raw === null ? null : raw.replace(/^#\s+[^\n]*\n+/, '')

  useEffect(() => {
    if (!active) {
      setLoaded(null)
      return
    }
    let live = true
    void helpBody(active.id, lang).then((text) => {
      if (live) setLoaded({ topicId: active.id, requestedLang: lang, text })
    })
    return () => {
      live = false
    }
  }, [active, lang])

  useEffect(() => {
    let live = true
    const handle = setTimeout(() => {
      void searchTopics(query, lang).then((found) => {
        if (live) setHits(found)
      })
    }, 120)
    return () => {
      live = false
      clearTimeout(handle)
    }
  }, [query, lang])

  /** topics in sidebar order that match the current query */
  const visibleTopics = useMemo(
    () =>
      HELP_TOPICS.filter((t) => hits.has(t.id)).sort(
        (a, b) =>
          HELP_GROUPS.findIndex((g) => g.id === a.group) -
            HELP_GROUPS.findIndex((g) => g.id === b.group) || a.order - b.order,
      ),
    [hits],
  )

  /** `## heading` lines of the active body, in order */
  const toc = useMemo(() => {
    if (body === null) return [] as string[]
    const out: string[] = []
    for (const line of body.split('\n')) {
      const m = /^## (.+)$/.exec(line)
      if (m) out.push(m[1]!.trim())
    }
    return out
  }, [body])

  // reset scroll when the topic changes
  useEffect(() => {
    mainRef.current?.scrollTo({ left: 0, top: 0 })
  }, [activeId, articleLang])

  useEffect(() => {
    const scroller = mainRef.current
    if (!verticalArticle || !scroller) return

    const onWheel = (event: WheelEvent) => {
      // A conventional mouse wheel has no horizontal axis. Keep trackpad
      // gestures, zoom, and Shift+wheel on their native paths.
      if (event.deltaX || !event.deltaY || event.ctrlKey || event.shiftKey) return
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? scroller.clientWidth
          : event.deltaMode === WheelEvent.DOM_DELTA_LINE
            ? 16
            : 1
      const before = scroller.scrollLeft
      scroller.scrollLeft += event.deltaY * unit
      if (scroller.scrollLeft !== before) event.preventDefault()
    }

    scroller.addEventListener('wheel', onWheel, { passive: false })
    return () => scroller.removeEventListener('wheel', onWheel)
  }, [verticalArticle])

  const gotoTopic = (id: string) => {
    if (HELP_TOPICS.some((t) => t.id === id)) setActiveId(id)
  }

  const stepTopic = (dir: 1 | -1) => {
    const i = visibleTopics.findIndex((t) => t.id === activeId)
    const next = visibleTopics[Math.min(Math.max(i + dir, 0), visibleTopics.length - 1)]
    if (next && next.id !== activeId) setActiveId(next.id)
  }

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    // ignore keys typed into the search box itself (except Escape)
    if (e.target instanceof HTMLInputElement) {
      if (e.key === 'Escape') {
        setQuery('')
        e.currentTarget.focus()
      }
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      stepTopic(e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === '/') {
      e.preventDefault()
      searchRef.current?.focus()
    }
  }

  const scrollToHeading = (index: number) => {
    // the TOC is built from `## ` lines; the Markdown renderer emits them as
    // .ai-md-h2 (it renders all heading levels as <p class="ai-md-h…">)
    const headings = mainRef.current?.querySelectorAll('.help-article .ai-md-h2')
    headings?.[index]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="help-root" onKeyDown={onKeyDown} tabIndex={-1}>
      <aside className="help-side">
        <div className="help-search-row">
          <input
            ref={searchRef}
            className="help-search"
            type="search"
            placeholder={t('helpSearchPlaceholder')}
            value={query}
            aria-label={t('helpSearchLabel')}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <span className="help-hit-count">
              {t(visibleTopics.length === 1 ? 'helpHitCountOne' : 'helpHitCount', {
                n: visibleTopics.length,
              })}
            </span>
          )}
        </div>
        <nav className="help-nav" aria-label={t('helpContentsLabel')}>
          {HELP_GROUPS.map((g) => {
            const topics = visibleTopics.filter((t) => t.group === g.id)
            if (topics.length === 0) return null
            return (
              <div key={g.id} className="help-group">
                <div className="help-group-title">{groupTitle(g.id, lang)}</div>
                <div className="help-group-topics">
                  {topics.map((t) => {
                    const title = topicTitle(t.id, lang)
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`help-topic${t.id === activeId ? ' active' : ''}`}
                        aria-current={t.id === activeId ? 'page' : undefined}
                        lang={
                          lang === 'mn-Mong' && !MONGOLIAN_SCRIPT.test(title) ? 'en' : undefined
                        }
                        onClick={() => setActiveId(t.id)}
                      >
                        {title}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>
      </aside>
      <main className="help-main" ref={mainRef} tabIndex={verticalArticle ? 0 : undefined}>
        {englishFallback && (
          <p
            className="help-language-fallback"
            role="status"
            lang={lang === 'mn-Cyrl' ? 'mn-Cyrl' : 'en'}
            dir="ltr"
            style={{ writingMode: 'horizontal-tb', textOrientation: 'mixed' }}
          >
            {lang === 'mn-Cyrl'
              ? 'Энэ сэдвийн монгол орчуулга хараахан бэлэн болоогүй. Англи хувилбарыг үзүүлж байна.'
              : `This help topic is not yet available in ${lang}. Showing the English manual.`}
          </p>
        )}
        {active ? (
          <article
            className="help-article"
            key={active.id}
            lang={articleLang}
            dir={articleLang === 'ar' || articleLang === 'he' ? 'rtl' : 'ltr'}
            style={
              englishFallback
                ? { writingMode: 'horizontal-tb', textOrientation: 'mixed' }
                : undefined
            }
          >
            <h1>{topicTitle(active.id, articleLang)}</h1>
            {toc.length > 1 && (
              <nav className="help-toc" aria-label={tocTitle}>
                <div
                  className="help-toc-title"
                  lang={verticalArticle && !MONGOLIAN_SCRIPT.test(tocTitle) ? 'en' : undefined}
                >
                  {tocTitle}
                </div>
                {toc.map((h, i) => (
                  <button
                    key={i}
                    type="button"
                    className="help-toc-item"
                    onClick={() => scrollToHeading(i)}
                  >
                    {h}
                  </button>
                ))}
              </nav>
            )}
            {body !== null ? (
              <Markdown
                text={body}
                images={{ resolve: (href) => helpImage(href, articleLang) }}
                nav={{
                  scheme: 'help://',
                  onNavigate: (href) => {
                    const id = href.replace(/^help:\/\//, '').replace(/\/$/, '')
                    gotoTopic(id)
                  },
                }}
              />
            ) : (
              <p className="help-missing">{t('helpTopicMissing')}</p>
            )}
          </article>
        ) : null}
      </main>
    </div>
  )
}
