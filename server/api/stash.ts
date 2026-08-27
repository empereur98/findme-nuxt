import { execSync } from 'child_process'

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const stashId = String(query.id || 'stash@{0}')

  if (!/^stash@\{\d+\}$/.test(stashId)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: 'Invalid stash id. Expected format: stash@{N}',
    })
  }

  try {
    const output = execSync(`git show ${stashId}`).toString()
    return { success: true, output }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      message: error.message,
    })
  }
})
