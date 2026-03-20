/** 备忘录条目 */
export interface Memo {
  id: string
  content: string
  /** 截止日期 (可选, YYYY-MM-DD 格式) */
  deadline?: string
  createdAt: string
}
