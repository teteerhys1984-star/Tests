import { useMemo } from 'react'
import { richToHtml } from '../lib/tex'

/** نص عربي مع صيغ كيميائية KaTeX معزولة LTR. الحروف اللاتينية المنفردة (رموز العناصر) تُعرض تلقائياً كصيغ. */
export function Rich({
  text,
  className = '',
  as: Tag = 'span',
}: {
  text: string
  className?: string
  as?: 'span' | 'div' | 'p'
}) {
  const html = useMemo(() => richToHtml(text), [text])
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
