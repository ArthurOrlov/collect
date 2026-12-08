import { TAG_SEPARATOR, TAG_TREE, type TagNode } from './taxonomy'

export const MAX_TAGS = 10
export const MAX_TAG_LENGTH = 24
export const MAX_TAG_DEPTH = 4

const cleanSegment = (s: string) =>
  s.trim().replace(/^#+/, '').replace(/\s+/g, ' ').trim().slice(0, MAX_TAG_LENGTH).trim()

export const normalizeTag = (raw: string): string =>
  raw
    .split('/')
    .map(cleanSegment)
    .filter(Boolean)
    .slice(0, MAX_TAG_DEPTH)
    .join(TAG_SEPARATOR)

export const tagKey = (tag: string): string => tag.toLowerCase()

export const tagSegments = (tag: string): string[] =>
  tag.split('/').map(s => s.trim()).filter(Boolean)

export const tagLeaf = (tag: string): string => tagSegments(canonicalTag(tag)).at(-1) ?? tag

export const joinSegments =(segments: string[]): string => segments.join(TAG_SEPARATOR)

export interface FlatTagNode {
  path: string
  segments: string[]
  label: string
  depth: number
  hasChildren: boolean
}

const flatten = (nodes: TagNode[], parents: string[] = []): FlatTagNode[] =>
  nodes.flatMap((node) => {
    const segments = [...parents, node.label]
    return [
      {
        path: joinSegments(segments),
        segments,
        label: node.label,
        depth: parents.length,
        hasChildren: !!node.children?.length
      },
      ...flatten(node.children ?? [], segments)
    ]
  })

export const FLAT_TAGS: FlatTagNode[] = flatten(TAG_TREE)

const pathIndex = new Map(FLAT_TAGS.map(n => [tagKey(n.path), n]))

export const isTaxonomyTag = (tag: string): boolean => pathIndex.has(tagKey(normalizeTag(tag)))

export const canonicalTag = (raw: string): string => {
  const tag = normalizeTag(raw)
  if (!tag) return ''

  const exact = pathIndex.get(tagKey(tag))
  if (exact) return exact.path

  if (!tag.includes(TAG_SEPARATOR)) {
    const byLabel = FLAT_TAGS.filter(n => tagKey(n.label) === tagKey(tag))
    if (byLabel.length === 1) return byLabel[0]!.path
  }
  return tag
}

export const matchesPrefix = (tag: string, prefix: string[]): boolean => {
  if (!prefix.length) return true
  const segments = tagSegments(canonicalTag(tag))
  if (segments.length < prefix.length) return false
  return prefix.every((p, i) => tagKey(p) === tagKey(segments[i]!))
}

export const relatedness = (tag: string, mine: string[][]): number => {
  const segments = tagSegments(canonicalTag(tag))
  let best = 0
  for (const other of mine) {
    let n = 0
    while (n < segments.length && n < other.length && tagKey(segments[n]!) === tagKey(other[n]!)) n++
    if (n > best) best = n
  }
  return best
}

export const nextLevelOptions = (
  tagLists: Array<string[] | null | undefined>,
  prefix: string[]
): Array<{ label: string; count: number }> => {
  const map = new Map<string, { label: string; count: number }>()

  for (const list of tagLists) {
    const seen = new Set<string>()
    for (const raw of list ?? []) {
      const canonical = canonicalTag(raw)
      if (!canonical || !matchesPrefix(canonical, prefix)) continue
      const segment = tagSegments(canonical)[prefix.length]
      if (!segment) continue
      const key = tagKey(segment)
      if (seen.has(key)) continue
      seen.add(key)
      const entry = map.get(key)
      if (entry) entry.count++
      else map.set(key, { label: segment, count: 1 })
    }
  }

  return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ru'))
}

export const rankTags = (lists: Array<string[] | null | undefined>): string[] => {
  const map = new Map<string, { label: string; count: number }>()

  for (const list of lists) {
    for (const raw of list ?? []) {
      const label = canonicalTag(raw)
      if (!label) continue
      const key = tagKey(label)
      const entry = map.get(key)
      if (entry) entry.count++
      else map.set(key, { label, count: 1 })
    }
  }

  return [...map.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ru'))
    .map(e => e.label)
}
