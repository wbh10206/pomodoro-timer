/**
 * [已废弃] 计时器 Hook
 * 计时器引擎已迁移至主进程 (electron/timerEngine.ts)，
 * 渲染进程不再运行 setInterval。
 * 保留此文件防止残留引用报错。
 */
export function useTimer() {
  // no-op: 计时逻辑已在主进程中运行
}
