import { getProminentDisplays } from '@/lib/schools'

export async function GET() {
  try {
    const items = await getProminentDisplays()
    return Response.json({ success: true, data: items })
  } catch (error) {
    console.error('API Error fetching prominent displays:', error)
    return Response.json(
      { success: false, message: 'Failed to fetch prominent displays' },
      { status: 500 }
    )
  }
}
