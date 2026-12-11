import { servePage } from '../../public-route'

export function GET() {
  return servePage('/about')
}
