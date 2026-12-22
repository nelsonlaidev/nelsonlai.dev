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

function closeWord(query: string, word: string) {
  if (query.length < 4 || Math.abs(query.length - word.length) > 1) return false

  let i = 0
  while (i < query.length && query[i] === word[i]) i += 1

  if (query.length !== word.length) {
    return query.slice(i + Number(query.length > word.length)) === word.slice(i + Number(word.length > query.length))
  }

  return (
    query.slice(i + 1) === word.slice(i + 1) ||
    (query[i] === word[i + 1] && query[i + 1] === word[i] && query.slice(i + 2) === word.slice(i + 2))
  )
}

type SearchItem = { title: string; aliases: string; action?: string }

export function searchScore(item: SearchItem, query: string) {
  return scoreNormalized(
    {
      title: normalizeSearch(item.title),
      aliases: normalizeSearch(item.aliases),
      action: item.action,
    },
    normalizeSearch(query),
  )
}

export function scoreNormalized(item: SearchItem, query: string) {
  if (!query) return 0

  const { title, aliases } = item

  if (title === query) return 1000
  if (item.action && aliases.split(' ').includes(query)) return 870
  if (title.startsWith(query)) return 850
  if (title.includes(query)) return 770
  if (aliases.split(' ').includes(query)) return 700
  if (aliases.includes(query)) return 600

  const parts = query.split(' ')
  let score = 0

  for (const part of parts) {
    if (title.includes(part)) score += 520
    else if (aliases.includes(part)) score += 350
    else if (`${title} ${aliases}`.split(' ').some((word) => closeWord(part, word))) score += 180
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
