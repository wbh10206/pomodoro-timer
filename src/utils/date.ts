import dayjs from 'dayjs'

/**
 * 获取今天的日期字符串 (YYYY-MM-DD)
 */
export function getToday(): string {
  return dayjs().format('YYYY-MM-DD')
}

/**
 * 格式化日期为中文显示
 */
export function formatDateCN(date: string): string {
  const d = dayjs(date)
  return `${d.year()}年${d.month() + 1}月${d.date()}日`
}

/**
 * 格式化截止日期
 */
export function formatDeadline(deadline: string): string {
  return dayjs(deadline).format('YYYY/MM/DD') + ' 前'
}
