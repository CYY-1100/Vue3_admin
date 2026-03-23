import { defineStore } from 'pinia'

export const useGlobalStore = defineStore('global', () => {
  // username
  let username = localStorage.getItem('username') || ''

  // 动作 (actions)
  function getUserName() {
    return username
  }
  return { username, getUserName }
})
