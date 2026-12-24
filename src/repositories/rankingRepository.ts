import { supabase } from '@/lib/supabaseClient'
import type { IconType, RankingEntry } from '@/types'

interface RankingRpcRow {
  user_id: string
  nickname: string
  icon_type: string
  icon_value: string | null
  new_word_count: number
  is_me: boolean
}

export function toRankingEntry(row: RankingRpcRow): RankingEntry {
  return {
    userId: row.user_id,
    nickname: row.nickname,
    iconType: row.icon_type as IconType,
    iconValue: row.icon_value,
    newWordCount: row.new_word_count,
    isMe: row.is_me,
  }
}

/** 自分と、ダッシュボードを公開しているフレンドの「今週新しく覚えた単語数」を取得する */
export async function getWeeklyRanking(): Promise<RankingEntry[]> {
  const { data, error } = await supabase.rpc('get_weekly_ranking')
  if (error) {
    throw error
  }
  return ((data ?? []) as RankingRpcRow[]).map(toRankingEntry)
}
