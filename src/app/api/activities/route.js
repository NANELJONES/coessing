import { getActivityContents } from '@/lib/schools'
import { isActivityGroup } from '@/lib/activityGroups'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const first = parseInt(searchParams.get('first') || '12', 10)
    const skip = parseInt(searchParams.get('skip') || '0', 10)
    const schoolId = searchParams.get('schoolId') || ''
    const activityType = searchParams.get('activityType') || ''

    if (activityType && !isActivityGroup(activityType)) {
      return Response.json({ success: false, message: 'Invalid activity group' }, { status: 400 })
    }

    const { items, pageInfo } = await getActivityContents({
      first: Number.isFinite(first) && first > 0 ? Math.min(first, 50) : 12,
      skip: Number.isFinite(skip) && skip >= 0 ? skip : 0,
      schoolId,
      activityType,
    })

    return Response.json({ success: true, data: items, pageInfo })
  } catch (error) {
    console.error('API Error fetching activities:', error)
    return Response.json(
      { success: false, message: error.message || 'Failed to fetch activities' },
      { status: 500 }
    )
  }
}
