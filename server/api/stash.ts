import { execSync } from 'child_process'

export default defineEventHandler((event) => {
  try {
    const query = getQuery(event)
    const stashId = query.id || 'stash@{0}'
    const output = execSync(`git show ${stashId}`).toString()
    return { success: true, output }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
})
