const z85Alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#'
const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

function z85Encode (text: string): string {
  const bytes = Buffer.from(text)
  let encoded = ''
  for (let offset = 0; offset < bytes.length; offset += 4) {
    let value = bytes.readUInt32BE(offset)
    let block = ''
    for (let digit = 0; digit < 5; digit++) {
      block = z85Alphabet[value % 85] + block
      value = Math.floor(value / 85)
    }
    encoded += block
  }
  return encoded
}

// The shop's monthly coupons are the Z85-encoded text MMMYY-NN, where NN is the discount in percent.
export function couponForThisMonth (discountPercent: number): string {
  const now = new Date()
  const year = String(now.getFullYear()).slice(2)
  return z85Encode(`${months[now.getMonth()]}${year}-${String(discountPercent).padStart(2, '0')}`)
}
