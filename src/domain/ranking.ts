import type { RankingEntry } from '@/types'

export interface RankedEntry extends RankingEntry {
  /** 同じ語数なら同じ順位（1, 1, 3 …）。まだ0語の人は順位なし（null） */
  rank: number | null
}

/** 語数の多い順に並べて順位を付ける */
export function rankEntries(entries: RankingEntry[]): RankedEntry[] {
  return [...entries]
    .sort((a, b) => b.newWordCount - a.newWordCount)
    .map((entry) => ({
      ...entry,
      rank: entry.newWordCount === 0 ? null : entries.filter((e) => e.newWordCount > entry.newWordCount).length + 1,
    }))
}

const PODIUM_SIZE = 3

/**
 * 表彰台に乗せる人（1語以上の上位3人）と、下のリストに出す人に分ける。
 * 3位が同率で4人以上いるときなど、台に乗りきらない人は同じ順位のままリストに回す。
 */
export function splitPodium(ranked: RankedEntry[]): { podium: RankedEntry[]; rest: RankedEntry[] } {
  const podium = ranked.filter((e) => e.rank !== null).slice(0, PODIUM_SIZE)
  return { podium, rest: ranked.filter((e) => !podium.includes(e)) }
}

/** 自分の順位カードに出す一言。1つ上の順位の人と並ぶまでの語数を伝える */
export function getRankingMessage(ranked: RankedEntry[]): string {
  const me = ranked.find((e) => e.isMe)
  if (!me) return ''
  // ranked は語数の多い順なので、自分より多い人の最後が「1つ上」になる
  const next = ranked.filter((e) => e.newWordCount > me.newWordCount).at(-1)
  if (next) return `${next.rank}位まであと${next.newWordCount - me.newWordCount}語`
  if (me.newWordCount === 0) return '1語覚えると1位になれます'
  return ranked.some((e) => !e.isMe && e.rank === 1) ? '同率1位です' : '今週のトップです！'
}

/** 今週（日本時間の月曜〜日曜）の期間を「12/21(月)〜12/27(日)」の形で返す */
export function formatJstWeekRange(now: Date = new Date()): string {
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000)
  const daysFromMonday = (jst.getUTCDay() + 6) % 7
  const format = (offset: number) => {
    const day = new Date(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate() - daysFromMonday + offset))
    return `${day.getUTCMonth() + 1}/${day.getUTCDate()}`
  }
  return `${format(0)}(月)〜${format(6)}(日)`
}
