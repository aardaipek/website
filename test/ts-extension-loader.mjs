// Test-only resolve hook: lets Node's TypeScript stripping load the app's extensionless relative
// imports (`'./config'`) that Next resolves at build time. Nothing here ships with the app.
export async function resolve(specifier, context, next) {
  try {
    return await next(specifier, context)
  } catch (error) {
    const relative = specifier.startsWith('./') || specifier.startsWith('../')
    if (error.code === 'ERR_MODULE_NOT_FOUND' && relative && !/\.\w+$/.test(specifier)) {
      return next(`${specifier}.ts`, context)
    }
    // `next/og` ships as a plain file with no package export.
    if (error.code === 'ERR_MODULE_NOT_FOUND' && specifier === 'next/og') {
      return next('next/og.js', context)
    }
    throw error
  }
}
