import { getActivityTypes } from '@/lib/schools'

export async function GET() {
  try {
    const items = await getActivityTypes({ schoolType: 'coessing' })
    return Response.json({ success: true, data: items })
  } catch (error) {
    console.error('API Error fetching activity types:', error)
    return Response.json(
      { success: false, message: error.message || 'Failed to fetch activity types' },
      { status: 500 }
    )
  }
}
