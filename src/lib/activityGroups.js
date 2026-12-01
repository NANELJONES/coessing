export const ACTIVITY_GROUPS = [
  { value: 'biogeochemistry', label: 'Biogeochemistry' },
  { value: 'fisheriesAndConservation', label: 'Fisheries and Conservation' },
  { value: 'sciencePolicyOfPlastics', label: 'Science Policy of Plastics' },
  { value: 'physicalOceanographyAndModelling', label: 'Physical Oceanography and Modelling' },
]

const LABELS = new Map(ACTIVITY_GROUPS.map((group) => [group.value, group.label]))

export function isActivityGroup(value) {
  return LABELS.has(value)
}

export function activityGroupLabel(value) {
  if (!value) return 'Project Track'
  return LABELS.get(value) || String(value)
}

export function groupActivities(items = []) {
  const buckets = new Map()
  for (const item of items) {
    const key = item?.activityType || 'other'
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(item)
  }

  const ordered = ACTIVITY_GROUPS.map((group) => group.value).filter((value) => buckets.has(value))
  for (const key of buckets.keys()) {
    if (!ordered.includes(key)) ordered.push(key)
  }

  return ordered.map((type) => ({
    type,
    label: activityGroupLabel(type),
    entries: buckets.get(type),
  }))
}
