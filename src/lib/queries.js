import { gql } from 'graphql-request'

export const GET_SCHOOLS = gql`
  query GetSchools($first: Int!) {
    schoolsConnection(first: $first, orderBy: schoolYear_DESC, where: { schoolType: coessing }) {
      edges {
        node {
          country
          coverImage {
            url
          }
          excerpt
          id
          schoolName
          schoolLocation
          schoolStatus
          schoolTheme
          schoolYear
          slug
          instructors
        }
      }
    }
  }
`

const SCHOOL_DETAIL_FIELDS = `
  country
  coverImage {
    url
  }
  excerpt
  id
  schoolName
  schoolLocation
  schoolDetails {
    raw
  }
  schoolStatus
  schoolTheme
  schoolYear
  schoolType
  slug
  instructors
  funders {
    funderName
    funderLogo {
      url
    }
  }
  schoolPartner {
    schoolName
    logo {
      url
    }
  }
`

export const GET_SCHOOL_BY_SLUG = gql`
  query GetSchoolBySlug($slug: String!) {
    school(where: { slug: $slug }) {
      ${SCHOOL_DETAIL_FIELDS}
    }
  }
`

export const GET_SCHOOL_BY_ID = gql`
  query GetSchoolById($id: ID!) {
    school(where: { id: $id }) {
      ${SCHOOL_DETAIL_FIELDS}
    }
  }
`

// Lightweight query for school lists (only essential fields)
export const GET_SCHOOLS_LIST = gql`
  query GetSchoolsList($first: Int!) {
    schoolsConnection(first: $first, orderBy: schoolYear_DESC, where: { schoolType: coessing }) {
      edges {
        node {
          id
          schoolName
          schoolYear
          slug
        }
      }
    }
  }
`

export const GET_GALLERIES_BY_SCHOOL = gql`
  query GetGalleriesBySchool($slug: String!, $first: Int!, $skip: Int!) {
    galleriesConnection(
      where: { school: { slug: $slug } }
      first: $first
      skip: $skip
      orderBy: createdAt_DESC
    ) {
      edges {
        node {
          id
          title
          galleryAsset {
            url
            id
          }
          school {
            slug
          }
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`

export const GET_FUNDERS = gql`
  query GetFunders {
    fundersConnection {
      edges {
        node {
          funderName
          funderLogo {
            url
          }
        }
      }
    }
  }
`

export const GET_SCHOOL_PARTNERS = gql`
  query GetSchoolPartners {
    schoolPartnersConnection {
      edges {
        node {
          logo {
            url
          }
          schoolName
        }
      }
    }
  }
`

export const GET_COMMUNITY_VOICES = gql`
  query GetCommunityVoices($first: Int!, $skip: Int!) {
    communityVoicesConnection(
      first: $first
      skip: $skip
      orderBy: createdAt_DESC
      where: { schoolType: coessing }
    ) {
      edges {
        node {
          id
          voice { url mimeType }
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`

export const GET_TESTIMONIAL_YEARS = gql`
  query GetTestimonialYears($first: Int!, $skip: Int!) {
    testimonialsConnection(
      first: $first
      skip: $skip
      where: { schoolType: coessing }
    ) {
      edges {
        node {
          schoolYear
          school {
            schoolYear
          }
        }
      }
      pageInfo {
        hasNextPage
      }
    }
  }
`

export const GET_TESTIMONIALS = gql`
  query GetTestimonials($first: Int!, $skip: Int!, $year: String!, $yearInt: Int!) {
    testimonialsConnection(
      first: $first
      skip: $skip
      orderBy: createdAt_DESC
      where: {
        schoolType: coessing
        OR: [{ schoolYear: $year }, { school: { schoolYear: $yearInt } }]
      }
    ) {
      edges {
        node {
          id
          title
          interest
          schoolYear
          testimonial
          school {
            id
            schoolYear
            schoolName
            slug
          }
          image {
            url
            mimeType
            fileName
          }
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`

// Query to get all schools for filtering (to extract unique years)
export const GET_SCHOOL_GALLERY = gql`
  query GetSchoolGallery($id: ID!) {
    school(where: { id: $id }) {
      id
      schoolType
      gallery {
        url
        mimeType
        fileName
      }
    }
  }
`

export const GET_PROMINENT_DISPLAYS = gql`
  query GetProminentDisplays($first: Int!, $skip: Int!) {
    prominentDisplaysAndPresentationsConnection(
      first: $first
      skip: $skip
      orderBy: createdAt_DESC
    ) {
      edges {
        node {
          id
          title
          link
          file {
            url
            mimeType
            fileName
          }
        }
      }
      pageInfo {
        hasNextPage
      }
    }
  }
`

export const GET_ALL_SCHOOLS_FOR_FILTERS = gql`
  query GetAllSchoolsForFilters {
    schoolsConnection(first: 1000, where: { schoolType: coessing }) {
      edges {
        node {
          schoolYear
          country
          schoolStatus
          schoolLocation
        }
      }
    }
  }
`