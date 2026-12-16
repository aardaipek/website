import type { ReactNode } from 'react'
import type { SafeBlock, SafeInline } from '@/lib/public-writing-parse'

const linkPattern = /\[([^\]\n]+)\]\((https:\/\/[^\s)]+|mailto:[^\s)]+)\)/g

function inlineText(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(linkPattern)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(match.input.slice(last, index))
    const href = match[2]
    nodes.push(
      <a key={`${index}-${href}`} href={href} rel={href.startsWith('https:') ? 'noopener noreferrer' : undefined}>
        {match[1]}
      </a>,
    )
    last = index + match[0].length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

function renderInlines(inlines: SafeInline[]): ReactNode[] {
  return inlines.map((node, idx) => {
    if (node.type === 'link') {
      return (
        <a
          key={`${idx}-${node.href}`}
          href={node.href}
          rel={node.href.startsWith('https:') ? 'noopener noreferrer' : undefined}
        >
          {node.label}
        </a>
      )
    }
    return <span key={idx}>{node.text}</span>
  })
}

/**
 * Renders the public-article fallback as structured React elements (text, safe links,
 * and horizontally scrollable tables). Never executes raw HTML, scripts or MDX.
 */
export function SafeArticle({
  blocks,
  text = '',
  scrollClassName = '',
  scrollLabel = 'Scroll horizontally',
}: {
  blocks?: SafeBlock[]
  text?: string
  scrollClassName?: string
  scrollLabel?: string
}) {
  if (blocks && blocks.length > 0) {
    return (
      <>
        {blocks.map((block, index) => {
          switch (block.type) {
            case 'heading':
              return block.level === 3 ? (
                <h3 key={index}>{renderInlines(block.inlines)}</h3>
              ) : (
                <h2 key={index}>{renderInlines(block.inlines)}</h2>
              )
            case 'paragraph':
              return <p key={index}>{renderInlines(block.inlines)}</p>
            case 'blockquote':
              return (
                <blockquote key={index}>
                  <p>{renderInlines(block.inlines)}</p>
                </blockquote>
              )
            case 'list': {
              const ListTag = block.ordered ? 'ol' : 'ul'
              return (
                <ListTag key={index}>
                  {block.items.map((item, itemIdx) => (
                    <li key={itemIdx}>{renderInlines(item)}</li>
                  ))}
                </ListTag>
              )
            }
            case 'table':
              return (
                <div
                  key={index}
                  className={scrollClassName}
                  tabIndex={0}
                  role="region"
                  aria-label={scrollLabel}
                >
                  <table>
                    {block.headers.length > 0 ? (
                      <thead>
                        <tr>
                          {block.headers.map((cell, cellIdx) => (
                            <th key={cellIdx} scope="col">
                              {cell}
                            </th>
                          ))}
                        </tr>
                      </thead>
                    ) : null}
                    <tbody>
                      {block.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            case 'hr':
              return <hr key={index} />
          }
        })}
      </>
    )
  }

  return (
    <>
      {text.split(/\n\n+/).map((block, index) => {
        if (block.startsWith('## ')) return <h2 key={index}>{inlineText(block.slice(3))}</h2>
        const lines = block.split('\n')
        if (lines.length > 0 && lines.every((line) => line.startsWith('- '))) {
          return (
            <ul key={index}>
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>{inlineText(line.slice(2))}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{inlineText(block)}</p>
      })}
    </>
  )
}
