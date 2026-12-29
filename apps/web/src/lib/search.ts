export function normalizeSearch(value: string) {
  return (
    value
      .normalize('NFKD')
      // Fold Latin accents without erasing kana voicing marks or changing decomposed Hangul.
      .replaceAll(/(\p{Script=Latin})\p{M}+/gu, '$1')
      .normalize('NFC')
      .toLowerCase()
      .replaceAll(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
      .trim()
  )
}

function isCloseWord(query: string, word: string) {
  if (query.length < 4 || Math.abs(query.length - word.length) > 1) return false

  let mismatch = 0
  while (mismatch < query.length && query[mismatch] === word[mismatch]) mismatch += 1

  // Skip one extra character in the longer word.
  if (query.length > word.length) return query.slice(mismatch + 1) === word.slice(mismatch)
  if (query.length < word.length) return query.slice(mismatch) === word.slice(mismatch + 1)

  // Equal lengths allow a substitution or a swap of adjacent characters.
  if (query.slice(mismatch + 1) === word.slice(mismatch + 1)) return true

  return (
    query[mismatch] === word[mismatch + 1] &&
    query[mismatch + 1] === word[mismatch] &&
    query.slice(mismatch + 2) === word.slice(mismatch + 2)
  )
}

export function indexSearchItem(item: { title: string; aliases: string; action?: string }) {
  const title = normalizeSearch(item.title)
  const aliases = normalizeSearch(item.aliases)
  const aliasWords = aliases.split(' ')

  return { title, aliases, action: item.action, aliasWords, words: [...title.split(' '), ...aliasWords] }
}

export function searchScore(item: ReturnType<typeof indexSearchItem>, query: string) {
  if (!query) return 0

  const { title, aliases } = item

  if (title === query) return 1000
  const exactAlias = item.aliasWords.includes(query)
  if (item.action && exactAlias) return 870
  if (title.startsWith(query)) return 850
  if (title.includes(query)) return 770
  if (exactAlias) return 700
  if (aliases.includes(query)) return 600

  // Whole-query matches outrank even the strongest combination of individual words.
  const parts = query.split(' ')
  let score = 0

  for (const part of parts) {
    if (title.includes(part)) score += 520
    else if (aliases.includes(part)) score += 350
    else if (item.words.some((word) => isCloseWord(part, word))) score += 180
    else {
      if (part.length < 4) return 0

      let position = -1
      for (const character of part) {
        position = title.indexOf(character, position + 1)
        if (position === -1) return 0
      }
      score += 75
    }
  }

  return score / parts.length
}
