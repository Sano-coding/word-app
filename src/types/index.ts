export type IconType = 'default' | 'preset' | 'custom'

export type ThemeColor = 'default' | 'blue' | 'green' | 'warm' | 'pink' | 'plain'

export interface Account {
  id: string
  nickname: string
  iconType: IconType
  /** preset の場合はプリセットキー、custom の場合は圧縮済み画像の dataURL */
  iconValue: string | null
  createdAt: string
  /** 任意項目。フレンド一覧に表示される一言 */
  statusMessage: string | null
  themeColor: ThemeColor
  /** ダッシュボードをフレンドに公開するか（初期値は公開） */
  dashboardPublic: boolean
}

export interface Tanchou {
  id: string
  accountId: string
  name: string
  isStarred: boolean
  createdAt: string
  /** 単語帳一覧でのドラッグ並び替え順。小さいほど先頭に表示される */
  sortOrder: number
  /** 将来の共有機能（全体公開／フレンド公開）を見据えた予約フィールド。現状は常に 'private' で、UI には一切出さない */
  visibility: 'private'
  /** この単語帳内の単語がフラッシュカード／4択クイズで最後に出題された日時（未出題ならnull） */
  lastStudiedAt: string | null
}

export type MasteryLevel = 'not_memorized' | 'partially_memorized' | 'memorized'
export type StudyStatus = 'not_shown' | 'shown'

export interface Word {
  id: string
  tanchouId: string
  word: string
  meaning: string
  /** 補足。空文字列は「補足なし」を表す（任意項目） */
  note: string
  masteryLevel: MasteryLevel
  flashcardStatus: StudyStatus
  quizStatus: StudyStatus
  isStarred: boolean
  /** 単語リストでの表示順（登録順）。小さいほど先頭に表示される */
  sortOrder: number
  createdAt: string
}

export type NewWordInput = Pick<Word, 'word' | 'meaning'> & { note?: string }

/** 日付ごとの定着度別単語数スナップショット（ダッシュボードの推移グラフ用） */
export interface MasterySnapshot {
  /** YYYY-MM-DD（JST） */
  date: string
  notMemorized: number
  partiallyMemorized: number
  memorized: number
}

export type FriendshipStatus = 'pending' | 'accepted'
/** 自分が requester（送った側）か recipient（受け取った側）か */
export type FriendshipDirection = 'outgoing' | 'incoming'

/** 自分を主語にした friendships 1行（相手のプロフィール情報込み） */
export interface Friendship {
  id: string
  status: FriendshipStatus
  direction: FriendshipDirection
  createdAt: string
  respondedAt: string | null
  otherId: string
  otherNickname: string
  otherIconType: IconType
  otherIconValue: string | null
  otherStatusMessage: string | null
}

/** フレンドのダッシュボード用の単語帳（単語は集計に必要な状態のみで、本文・意味は含まない） */
export interface FriendDashboardTanchou {
  name: string
  lastStudiedAt: string | null
  words: Pick<Word, 'masteryLevel' | 'flashcardStatus' | 'quizStatus'>[]
}

/** フレンドのダッシュボード。相手が非公開に設定している場合は isPublic: false のみ */
export type FriendDashboard =
  | { isPublic: false }
  | { isPublic: true; tanchous: FriendDashboardTanchou[]; snapshots: MasterySnapshot[] }

/** 週間ランキングの1人分（自分と、ダッシュボードを公開しているフレンド） */
export interface RankingEntry {
  userId: string
  nickname: string
  iconType: IconType
  iconValue: string | null
  /** 今週（日本時間の月曜始まり）新しく覚えた単語の数 */
  newWordCount: number
  isMe: boolean
}

export interface ProfileSearchResult {
  id: string
  nickname: string
  iconType: IconType
  iconValue: string | null
}
