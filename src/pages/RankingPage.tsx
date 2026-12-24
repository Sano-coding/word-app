import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AvatarIcon } from '@/components/account/AvatarIcon'
import { Button } from '@/components/common/Button'
import { formatJstWeekRange, getRankingMessage, rankEntries, splitPodium } from '@/domain/ranking'
import type { RankedEntry } from '@/domain/ranking'
import { getWeeklyRanking } from '@/repositories/rankingRepository'
import { routes } from '@/routes'
import styles from './RankingPage.module.css'

const MEDAL_CLASS: Record<number, string> = { 1: styles.gold, 2: styles.silver, 3: styles.bronze }

/** 台の場所（左から2位・1位・3位）。同率のときは、場所と実際の順位が異なることがある */
const PLACES = [1, 2, 3] as const
const PLACE_CLASS: Record<number, string> = { 1: styles.placeCenter, 2: styles.placeLeft, 3: styles.placeRight }
const STAND_CLASS: Record<number, string> = { 1: styles.stand1, 2: styles.stand2, 3: styles.stand3 }

type LoadState = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; entries: RankedEntry[] }

function RowContent({ entry }: { entry: RankedEntry }) {
  return (
    <>
      <span
        className={`${styles.rank} ${MEDAL_CLASS[entry.rank ?? 0] ?? ''}`}
        aria-label={entry.rank ? `${entry.rank}位` : '順位なし'}
        role="img"
      >
        {entry.rank ?? '–'}
      </span>
      <AvatarIcon iconType={entry.iconType} iconValue={entry.iconValue} size={40} />
      <span className={styles.nameBlock}>
        <span className={styles.name}>{entry.nickname}</span>
        {entry.isMe && <span className={styles.meTag}>自分</span>}
      </span>
      <span className={styles.count}>
        <b className={styles.countNumber}>{entry.newWordCount}</b> 語
      </span>
      <span className={styles.chevron} aria-hidden="true">
        {entry.isMe ? '' : '›'}
      </span>
    </>
  )
}

function PodiumContent({ entry, place }: { entry: RankedEntry; place: number }) {
  const rank = entry.rank ?? place
  return (
    <>
      {entry.isMe && <span className={styles.meTag}>自分</span>}
      <span className={entry.isMe ? styles.myAvatar : undefined}>
        <AvatarIcon iconType={entry.iconType} iconValue={entry.iconValue} size={place === 1 ? 60 : 50} />
      </span>
      <span className={styles.podiumName}>{entry.nickname}</span>
      <span className={`${styles.stand} ${STAND_CLASS[rank]} ${MEDAL_CLASS[rank]}`}>
        <span className={styles.standRank}>{rank}位</span>
        <span className={styles.standCount}>{entry.newWordCount}語</span>
      </span>
    </>
  )
}

function Podium({ entries, onSelect }: { entries: RankedEntry[]; onSelect: (userId: string) => void }) {
  return (
    <ol className={styles.podium}>
      {PLACES.map((place) => {
        const entry = entries[place - 1]
        return (
          <li key={entry?.userId ?? `empty-${place}`} className={`${styles.place} ${PLACE_CLASS[place]}`}>
            {!entry ? (
              <div className={styles.podiumItem}>
                <span className={styles.vacant}>まだいません</span>
                <span className={`${styles.stand} ${STAND_CLASS[place]} ${styles.vacantStand}`}>
                  <span className={styles.standRank}>{place}位</span>
                </span>
              </div>
            ) : entry.isMe ? (
              <div className={styles.podiumItem}>
                <PodiumContent entry={entry} place={place} />
              </div>
            ) : (
              <button
                type="button"
                className={`${styles.podiumItem} ${styles.podiumButton}`}
                onClick={() => onSelect(entry.userId)}
              >
                <PodiumContent entry={entry} place={place} />
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default function RankingPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<LoadState>({ kind: 'loading' })

  useEffect(() => {
    let cancelled = false
    getWeeklyRanking().then(
      (entries) => {
        if (!cancelled) setState({ kind: 'ready', entries: rankEntries(entries) })
      },
      () => {
        if (!cancelled) setState({ kind: 'error' })
      },
    )
    return () => {
      cancelled = true
    }
  }, [])

  const entries = state.kind === 'ready' ? state.entries : []
  const me = entries.find((e) => e.isMe)
  const hasOthers = entries.some((e) => !e.isMe)
  // フレンドがいないときは競う相手がいないので、表彰台は出さない
  const { podium, rest } = hasOthers ? splitPodium(entries) : { podium: [], rest: entries }

  function openFriend(userId: string) {
    navigate(routes.friendDashboard(userId))
  }

  return (
    <div className="page">
      <h1 className={styles.title}>🏆 週間ランキング</h1>
      <p className={styles.period}>
        今週新しく覚えた単語の数　<span className={styles.nowrap}>{formatJstWeekRange()}</span>
      </p>

      {state.kind === 'loading' && <p className={styles.message}>読み込み中...</p>}
      {state.kind === 'error' && (
        <p className={styles.message}>
          ランキングを読み込めませんでした。
          <br />
          時間をおいて、もう一度開いてください。
        </p>
      )}

      {state.kind === 'ready' && (
        <>
          {me && hasOthers && (
            <section className={styles.myCard}>
              <div>
                <p className={styles.myLabel}>あなたの順位</p>
                <p className={styles.myMessage}>{getRankingMessage(entries)}</p>
              </div>
              <p className={styles.myRank}>
                <span className={styles.myRankNumber}>{me.rank ?? '–'}</span> 位
              </p>
            </section>
          )}

          {podium.length > 0 && <Podium entries={podium} onSelect={openFriend} />}

          {rest.length > 0 && (
            <ul className={styles.list}>
              {rest.map((entry) => (
                <li key={entry.userId}>
                  {entry.isMe ? (
                    <div className={`${styles.row} ${styles.myRow}`}>
                      <RowContent entry={entry} />
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={`${styles.row} ${styles.friendRow}`}
                      onClick={() => openFriend(entry.userId)}
                    >
                      <RowContent entry={entry} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {!hasOthers && (
            <section className={styles.emptyCard}>
              <span className={styles.emptyIcon} aria-hidden="true">
                👥
              </span>
              <p className={styles.emptyTitle}>フレンドと競ってみましょう</p>
              <p className={styles.emptyText}>
                フレンドを追加すると、
                <br />
                今週覚えた数を比べられます。
              </p>
              <Button onClick={() => navigate(routes.friendRequests)}>👤+ フレンドを追加</Button>
            </section>
          )}

          <p className={styles.note}>
            毎週月曜0時に0語から始まります。ダッシュボードを非公開にしているフレンドは表示されません。
          </p>
        </>
      )}
    </div>
  )
}
