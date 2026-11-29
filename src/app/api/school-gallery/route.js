import { getSchoolGallery } from '@/lib/schools'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id') || ''
    const first = parseInt(searchParams.get('first') || '12', 10)
    const skip = parseInt(searchParams.get('skip') || '0', 10)

    if (!id) {
      return Response.json({ success: false, message: 'id query param is required' }, { status: 400 })
    }

    const { items, pageInfo, total } = await getSchoolGallery(id, first, skip)
    return Response.json({ success: true, data: items, pageInfo, total })
  } catch (error) {
    console.error('API Error fetching school gallery:', error)
    return Response.json(
      { success: false, message: error.message || 'Failed to fetch gallery' },
      { status: 500 }
    )
  }
}
