import { graphcms } from './graphql'
import {
  GET_SCHOOLS,
  GET_SCHOOL_BY_SLUG,
  GET_SCHOOL_BY_ID,
  GET_GALLERIES_BY_SCHOOL,
  GET_FUNDERS,
  GET_SCHOOL_PARTNERS,
  GET_COMMUNITY_VOICES,
  GET_TESTIMONIALS,
  GET_TESTIMONIAL_YEARS,
  GET_SCHOOLS_LIST,
  GET_SCHOOL_GALLERY,
  GET_PROMINENT_DISPLAYS,
} from './queries'
import { activityGroupLabel } from './activityGroups'

const SITE_SCHOOL_TYPE = 'coessing'

/** Prefer slug for URLs; fall back to id when slug is missing. */
export function getSchoolPath(school) {
  const param = school?.slug || school?.id
  return param ? `/schools/${param}` : '/schools'
}

export function getSchoolKey(school, index = 0) {
  return school?.id || school?.slug || `school-${index}`
}

export async function getSchools(limit = 7) {
  try {
    const data = await graphcms.request(GET_SCHOOLS, { first: limit })
    return data.schoolsConnection.edges.map((edge) => edge.node)
  } catch (error) {
    console.error('Error fetching schools:', error)
    return []
  }
}

export async function getSchoolsList(limit = 50) {
  try {
    const data = await graphcms.request(GET_SCHOOLS_LIST, { first: limit })
    return data.schoolsConnection.edges.map((edge) => edge.node)
  } catch (error) {
    console.error('Error fetching schools list:', error)
    return []
  }
}

function isCoessingSchool(school) {
  if (!school) return false
  if (school.schoolType && school.schoolType !== 'coessing') return false
  return true
}

export async function getSchoolBySlug(slug) {
  return getSchoolByParam(slug)
}

/** Resolve a school by slug first, then by id (for CMS entries without slugs). */
export async function getSchoolByParam(param) {
  if (!param) return null

  try {
    const bySlug = await graphcms.request(GET_SCHOOL_BY_SLUG, { slug: param })
    if (isCoessingSchool(bySlug.school)) return bySlug.school
  } catch (error) {
    // Not found by slug — try id next
  }

  try {
    const byId = await graphcms.request(GET_SCHOOL_BY_ID, { id: param })
    if (isCoessingSchool(byId.school)) return byId.school
  } catch (error) {
    console.error('Error fetching school by param:', error)
  }

  return null
}

export async function getGalleriesBySchool(slug, first = 1, skip = 0) {
  try {
    const data = await graphcms.request(GET_GALLERIES_BY_SCHOOL, {
      slug,
      first,
      skip,
    })
    return {
      galleries: data.galleriesConnection.edges.map((edge) => edge.node),
      pageInfo: data.galleriesConnection.pageInfo,
    }
  } catch (error) {
    console.error('Error fetching galleries:', error)
    return { galleries: [], pageInfo: { hasNextPage: false } }
  }
}

export async function getFunders() {
  try {
    const data = await graphcms.request(GET_FUNDERS)
    return data.fundersConnection.edges.map((edge) => edge.node)
  } catch (error) {
    console.error('Error fetching funders:', error)
    return []
  }
}

/** @deprecated use getFunders */
export async function getPartners() {
  return getFunders()
}

export async function getSchoolPartners() {
  try {
    const data = await graphcms.request(GET_SCHOOL_PARTNERS)
    return data.schoolPartnersConnection.edges.map((edge) => edge.node)
  } catch (error) {
    console.error('Error fetching school partners:', error)
    return []
  }
}

export async function getCommunityVoices(first = 10, skip = 0) {
  try {
    const data = await graphcms.request(GET_COMMUNITY_VOICES, { first, skip })
    const edges = data.communityVoicesConnection.edges || []
    return {
      items: edges.map((e) => ({ id: e.node.id, voice: e.node.voice || [] })),
      pageInfo: data.communityVoicesConnection.pageInfo,
    }
  } catch (error) {
    console.error('Error fetching community voices:', error)
    return { items: [], pageInfo: { hasNextPage: false } }
  }
}

function mapTestimonialNode(node) {
  const mimeType = node.image?.mimeType || ''
  const mediaUrl = node.image?.url || ''
  const yearFromSchool = node.school?.schoolYear
  const year =
    yearFromSchool != null && yearFromSchool !== ''
      ? String(yearFromSchool)
      : node.schoolYear
        ? String(node.schoolYear)
        : null

  return {
    id: node.id,
    title: node.title,
    interest: node.interest,
    schoolYear: year,
    schoolName: node.school?.schoolName || '',
    schoolSlug: node.school?.slug || '',
    testimonial: node.testimonial,
    imageUrl: mediaUrl,
    mediaUrl,
    mimeType,
    mediaType: mimeType.startsWith('video/') ? 'video' : mediaUrl ? 'image' : 'none',
  }
}

/** Lightweight: only year fields, paginated server-side to build the year nav. */
export async function getTestimonialYears() {
  try {
    const years = new Set()
    let skip = 0
    const first = 100
    let hasNext = true

    while (hasNext) {
      const data = await graphcms.request(GET_TESTIMONIAL_YEARS, { first, skip })
      const edges = data.testimonialsConnection?.edges || []
      for (const e of edges) {
        const y = e.node.school?.schoolYear ?? e.node.schoolYear
        if (y != null && y !== '') years.add(String(y))
      }
      hasNext = Boolean(data.testimonialsConnection?.pageInfo?.hasNextPage)
      skip += first
      if (!edges.length) break
    }

    return [...years].sort((a, b) => Number(b) - Number(a))
  } catch (error) {
    console.error('Error fetching testimonial years:', error)
    return []
  }
}

export async function getTestimonials(first = 10, skip = 0, year) {
  try {
    if (!year) {
      return { items: [], pageInfo: { hasNextPage: false } }
    }

    const yearStr = String(year)
    const yearInt = parseInt(yearStr, 10)
    const data = await graphcms.request(GET_TESTIMONIALS, {
      first,
      skip,
      year: yearStr,
      yearInt: Number.isFinite(yearInt) ? yearInt : 0,
    })
    const edges = data.testimonialsConnection.edges || []
    return {
      items: edges.map((e) => mapTestimonialNode(e.node)),
      pageInfo: data.testimonialsConnection.pageInfo,
    }
  } catch (error) {
    console.error('Error fetching testimonials:', error)
    return { items: [], pageInfo: { hasNextPage: false } }
  }
}

function mapMedia(asset) {
  if (!asset?.url) return null
  return {
    url: asset.url,
    mimeType: asset.mimeType || '',
    fileName: asset.fileName || '',
  }
}

function assertSchoolId(schoolId) {
  if (!schoolId) return ''
  if (!/^[A-Za-z0-9]+$/.test(schoolId)) {
    throw new Error('Invalid school id')
  }
  return schoolId
}

function assertActivityTypeId(activityTypeId) {
  if (!activityTypeId) return ''
  if (!/^[A-Za-z0-9_-]+$/.test(activityTypeId)) {
    throw new Error('Invalid activity type id')
  }
  return activityTypeId
}

function activityTypesQuery(schoolType = SITE_SCHOOL_TYPE) {
  return `
    query GetActivityTypes {
      activityTypesConnection(
        first: 100
        orderBy: activityName_ASC
        where: { schoolType_contains_some: [${schoolType}] }
      ) {
        edges {
          node {
            id
            activityName
            description
            detailedDescription { raw }
            gallery { url mimeType fileName }
            link
            schoolType
          }
        }
      }
    }
  `
}

function activityContentsQuery({ schoolId, activityTypeId }) {
  // Site ownership comes from Activity Type.schoolType, not school.schoolType.
  // The school relation on activity content is display metadata only.
  const where = [
    `activityType_some: { schoolType_contains_some: [${SITE_SCHOOL_TYPE}] }`,
  ]

  const id = schoolId ? assertSchoolId(schoolId) : ''
  if (id) {
    where.push(`school: { id: "${id}" }`)
  }

  const typeId = activityTypeId ? assertActivityTypeId(activityTypeId) : ''
  if (typeId) {
    where.push(`activityType_some: { id: "${typeId}" }`)
  }

  return `
    query GetActivityContents($first: Int!, $skip: Int!) {
      activityContentsConnection(
        first: $first
        skip: $skip
        orderBy: createdAt_DESC
        where: { ${where.join(', ')} }
      ) {
        edges {
          node {
            id
            activityType {
              id
              activityName
              schoolType
            }
            gallery { url mimeType fileName }
            school { id slug schoolName schoolYear }
          }
        }
        pageInfo { hasNextPage }
      }
    }
  `
}

function mapActivityType(node) {
  if (!node?.id) return null
  const links = Array.isArray(node.link)
    ? node.link.filter((item) => typeof item === 'string' && item.trim())
    : typeof node.link === 'string' && node.link.trim()
      ? [node.link.trim()]
      : []
  return {
    id: node.id,
    activityName: node.activityName || '',
    description: node.description || '',
    detailedDescription: node.detailedDescription?.raw || null,
    gallery: (node.gallery || []).map(mapMedia).filter(Boolean),
    link: links,
    schoolType: Array.isArray(node.schoolType) ? node.schoolType : [],
  }
}

function mapActivity(node) {
  const types = (Array.isArray(node.activityType) ? node.activityType : [])
    .map(mapActivityType)
    .filter(Boolean)
  const names = types.map((type) => type.activityName).filter(Boolean)
  const primaryName = names[0] || ''

  return {
    id: node.id,
    activityType: primaryName,
    activityTypes: names,
    activityLabel: activityGroupLabel(primaryName),
    activityTypeIds: types.map((type) => type.id),
    gallery: (node.gallery || []).map(mapMedia).filter(Boolean),
    schoolId: node.school?.id || '',
    schoolSlug: node.school?.slug || '',
    schoolName: node.school?.schoolName || '',
    schoolYear: node.school?.schoolYear ?? null,
  }
}

export async function getSchoolGallery(id, first = 12, skip = 0) {
  try {
    if (!assertSchoolId(id)) {
      return { items: [], total: 0, pageInfo: { hasNextPage: false } }
    }

    const data = await graphcms.request(GET_SCHOOL_GALLERY, { id })
    const school = data.school
    if (!school || school.schoolType !== 'coessing') {
      return { items: [], total: 0, pageInfo: { hasNextPage: false } }
    }

    const all = (school.gallery || []).map(mapMedia).filter(Boolean)
    const start = Math.max(0, skip)
    const size = Math.max(1, first)
    return {
      items: all.slice(start, start + size),
      total: all.length,
      pageInfo: { hasNextPage: start + size < all.length },
    }
  } catch (error) {
    console.error('Error fetching school gallery:', error)
    return { items: [], total: 0, pageInfo: { hasNextPage: false } }
  }
}

export async function getActivityTypes({ schoolType = SITE_SCHOOL_TYPE } = {}) {
  try {
    const data = await graphcms.request(activityTypesQuery(schoolType))
    const edges = data?.activityTypesConnection?.edges || []
    return edges.map((edge) => mapActivityType(edge?.node)).filter(Boolean)
  } catch (error) {
    console.error('Error fetching activity types:', error)
    return []
  }
}

export async function getActivityContents({ first = 12, skip = 0, schoolId, activityType } = {}) {
  try {
    const query = activityContentsQuery({ schoolId, activityTypeId: activityType })
    const data = await graphcms.request(query, { first, skip })
    const connection = data.activityContentsConnection
    const edges = connection?.edges || []
    return {
      items: edges.map((edge) => mapActivity(edge.node)),
      pageInfo: connection?.pageInfo || { hasNextPage: false },
    }
  } catch (error) {
    console.error('Error fetching activity contents:', error)
    return { items: [], pageInfo: { hasNextPage: false } }
  }
}

export async function getProminentDisplays() {
  try {
    const items = []
    let skip = 0
    const first = 50
    let hasNext = true

    while (hasNext) {
      const data = await graphcms.request(GET_PROMINENT_DISPLAYS, { first, skip })
      const connection = data.prominentDisplaysAndPresentationsConnection
      const edges = connection?.edges || []
      for (const edge of edges) {
        const node = edge.node
        items.push({
          id: node.id,
          title: node.title || 'Untitled',
          link: typeof node.link === 'string' ? node.link.trim() : '',
          files: (node.file || []).map(mapMedia).filter(Boolean),
        })
      }
      hasNext = Boolean(connection?.pageInfo?.hasNextPage)
      skip += first
      if (!edges.length) break
    }

    return items
  } catch (error) {
    console.error('Error fetching prominent displays:', error)
    return []
  }
}

export function transformSchoolData(school) {
  return {
    id: school.id,
    schoolName: school.schoolName,
    year: school.schoolYear,
    slug: school.slug,
    theme: school.schoolTheme,
    location: school.schoolLocation,
    excerpt: school.excerpt,
    description: school.schoolDetails?.raw
      ? (() => {
          const paragraphs = school.schoolDetails.raw.children.filter(
            (child) => child.type === 'paragraph'
          )
          if (paragraphs.length === 0) return ''
          const firstPara = paragraphs[0]
          return firstPara.children.map((child) => child.text).join('')
        })()
      : '',
    coverImage: school.coverImage?.url || '/architecture_gif.gif',
    country: school.country,
    status: school.schoolStatus,
    instructors: school.instructors || [],
    funders: (school.funders || []).map((funder) => ({
      name: funder.funderName || '',
      logo: funder.funderLogo?.url || null,
    })),
    schoolPartners: (school.schoolPartner || []).map((partner) => ({
      name: partner.schoolName || '',
      logo: partner.logo?.url || null,
    })),
  }
}
