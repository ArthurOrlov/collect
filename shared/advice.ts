// Apply the same rule to fresh model prose and previously saved responses.
const request = /(?:^|[^\p{L}])(?:уточни|напиши|укажи|пришли|покажи|расскажи|перечисли|сообщи|опиши|подскажи|предоставь|ответь|добавь|загрузи|отправь|допиши|назови|поясни|поделись|поделитесь)(?:те)?(?!\p{L})/iu
const followUp = /(?:нужно|необходимо|важно|стоит|можно|следует|прошу)\s+(?:уточнить|указать|прислать|написать|сообщить|предоставить)|(?:если|когда) (?:вы )?(?:уточните|пришл[её]те|напишете|сообщите)|(?:можете|можешь) (?:уточнить|прислать|написать|сообщить)|я (?:смогу|могу) (?:подсказать|уточнить|помочь|составить)/iu

export function analysisText(text: string) {
  // Mask quoted titles before finding sentence boundaries, preserving string offsets.
  const prose = text.replace(/«[^»]*»|“[^”]*”|"[^"]*"/g, title => 'x'.repeat(title.length))
  const kept: string[] = []
  let start = 0
  for (const boundary of prose.matchAll(/(?<=[.!?…])\s+|$/gu)) {
    const sentence = prose.slice(start, boundary.index)
    if (!sentence.includes('?') && !request.test(sentence) && !followUp.test(sentence)) {
      kept.push(text.slice(start, boundary.index))
    }
    start = boundary.index + boundary[0].length
  }
  return kept.join(' ').trim()
}

export const limitedAnalysis = 'По имеющимся карточкам нельзя уверенно определить, каких предметов не хватает.'

export function savedAnalysis(text: string) {
  // Numbered titles may themselves be questions or contain imperative verbs.
  return text.split('\n\n').map((part, index) => {
    // Older reports could end with a separate clarification paragraph.
    if (!/^(Чего не хватает|Возможные дополнения)\n/.test(part)) {
      if (index && part !== 'После сверки с карточками новых позиций не осталось.') return ''
      return analysisText(part)
    }
    const [heading, ...lines] = part.split('\n')
    const entries = lines.map(line => {
      const separator = line.indexOf(' — ')
      if (separator < 0) return line
      const reason = analysisText(line.slice(separator + 3))
      return line.slice(0, separator) + (reason ? ' — ' + reason : '')
    })
    return [heading, ...entries].join('\n')
  }).filter(Boolean).join('\n\n') || limitedAnalysis
}
