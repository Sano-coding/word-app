import { describe, expect, it } from 'vitest'
import { formatJstWeekRange, getRankingMessage, rankEntries, splitPodium } from './ranking'
import type { RankingEntry } from '@/types'

function entry(userId: string, newWordCount: number, isMe = false): RankingEntry {
  return { userId, nickname: userId, iconType: 'default', iconValue: null, newWordCount, isMe }
}

const message = (entries: RankingEntry[]) => getRankingMessage(rankEntries(entries))

describe('rankEntries', () => {
  it('語数の多い順に順位を付ける', () => {
    const ranked = rankEntries([entry('a', 5), entry('b', 23), entry('c', 12)])
    expect(ranked.map((e) => [e.userId, e.rank])).toEqual([['b', 1], ['c', 2], ['a', 3]])
  })

  it('同じ語数は同じ順位にし、次の順位を人数分とばす', () => {
    expect(rankEntries([entry('a', 10), entry('b', 10), entry('c', 3)]).map((e) => e.rank)).toEqual([1, 1, 3])
  })

  it('0語の人には順位を付けない', () => {
    expect(rankEntries([entry('a', 0), entry('b', 1)]).map((e) => [e.userId, e.rank])).toEqual([['b', 1], ['a', null]])
  })

  it('空の配列を渡しても動く', () => {
    expect(rankEntries([])).toEqual([])
  })
})

describe('splitPodium', () => {
  const split = (entries: RankingEntry[]) => {
    const { podium, rest } = splitPodium(rankEntries(entries))
    return { podium: podium.map((e) => [e.userId, e.rank]), rest: rest.map((e) => [e.userId, e.rank]) }
  }

  it('上位3人を表彰台、残りをリストに分ける', () => {
    expect(split([entry('a', 9), entry('b', 7), entry('c', 5), entry('d', 3), entry('e', 0)])).toEqual({
      podium: [['a', 1], ['b', 2], ['c', 3]],
      rest: [['d', 4], ['e', null]],
    })
  })

  it('0語の人は、台が空いていても乗せない', () => {
    expect(split([entry('a', 2), entry('b', 0)])).toEqual({ podium: [['a', 1]], rest: [['b', null]] })
  })

  it('3位が同率で乗りきらない人は、3位のままリストに回す', () => {
    expect(split([entry('a', 9), entry('b', 7), entry('c', 5), entry('d', 5)])).toEqual({
      podium: [['a', 1], ['b', 2], ['c', 3]],
      rest: [['d', 3]],
    })
  })

  it('全員が0語なら、表彰台は空になる', () => {
    expect(split([entry('a', 0), entry('b', 0)])).toEqual({ podium: [], rest: [['a', null], ['b', null]] })
  })
})

describe('getRankingMessage', () => {
  it('1つ上の順位と並ぶまでの語数を伝える', () => {
    expect(message([entry('a', 23), entry('b', 20), entry('me', 18, true)])).toBe('2位まであと2語')
  })

  it('1つ上が同率なら、その順位までの語数を伝える', () => {
    expect(message([entry('a', 10), entry('b', 10), entry('me', 5, true)])).toBe('1位まであと5語')
  })

  it('自分が0語でも、すぐ上の順位までの語数を伝える', () => {
    expect(message([entry('a', 9), entry('b', 4), entry('me', 0, true)])).toBe('2位まであと4語')
  })

  it('単独1位と同率1位を区別する', () => {
    expect(message([entry('me', 5, true), entry('a', 3)])).toBe('今週のトップです！')
    expect(message([entry('a', 5), entry('me', 5, true)])).toBe('同率1位です')
  })

  it('全員が0語のとき', () => {
    expect(message([entry('a', 0), entry('me', 0, true)])).toBe('1語覚えると1位になれます')
  })
})

describe('formatJstWeekRange', () => {
  it('週の途中の日から月曜〜日曜を求める', () => {
    expect(formatJstWeekRange(new Date('2026-12-24T03:00:00Z'))).toBe('12/21(月)〜12/27(日)')
  })

  it('日本時間の月曜0時に切り替わる', () => {
    expect(formatJstWeekRange(new Date('2026-12-27T14:59:59Z'))).toBe('12/21(月)〜12/27(日)')
    expect(formatJstWeekRange(new Date('2026-12-27T15:00:00Z'))).toBe('12/28(月)〜1/3(日)')
  })
})
