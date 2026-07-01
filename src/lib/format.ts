const tl = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  maximumFractionDigits: 0,
})

export const money = (n: number) => tl.format(n)

export const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  })

export const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
  })

// "3 dk önce" style relative label
export const agoLabel = (iso: string) => {
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (secs < 60) return 'az önce'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins} dk önce`
  const hrs = Math.floor(mins / 60)
  return `${hrs} sa önce`
}
