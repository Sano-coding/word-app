import { describe, expect, it } from 'vitest'
import { toRankingEntry } from './rankingRepository'

describe('toRankingEntry', () => {
  it('converts a snake_case RPC row into the camelCase RankingEntry type', () => {
    expect(
      toRankingEntry({
        user_id: 'u1',
        nickname: 'たぬきち',
        icon_type: 'preset',
        icon_value: 'red-panda',
        new_word_count: 12,
        is_me: false,
      }),
    ).toEqual({
      userId: 'u1',
      nickname: 'たぬきち',
      iconType: 'preset',
      iconValue: 'red-panda',
      newWordCount: 12,
      isMe: false,
    })
  })
})
