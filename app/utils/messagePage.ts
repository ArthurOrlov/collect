export function isMessagePage(path: string) {
  return /^\/(messages|admin\/reports)\/*$/i.test(path)
}
