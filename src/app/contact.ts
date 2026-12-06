const WHATSAPP_NUMBER = '6285600604388'

export function whatsappLink(message?: string, customNumber?: string) {
  const digits = (customNumber || WHATSAPP_NUMBER).replace(/[^\d]/g, '') || WHATSAPP_NUMBER
  const url = new URL(`https://wa.me/${digits}`)
  if (message) url.searchParams.set('text', message)
  return url.toString()
}
