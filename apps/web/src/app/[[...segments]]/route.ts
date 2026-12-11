import { servePage } from '../../public-route'

export async function GET(_request: Request, { params }: { params: Promise<{ segments?: string[] }> }) {
  const { segments = [] } = await params
  return servePage('/' + segments.join('/'))
}
