export function activityGroupLabel(value) {
  if (!value) return 'Project Tracks'
  return String(value)
}

/**
 * Group activity content entries by Activity Type name.
 * Items may list multiple activityTypes; they appear in each matching group.
 * @param {Array} items
 * @param {string[]} preferredOrder - activityName order from the Activity Type model
 */
export function groupActivities(items = [], preferredOrder = []) {
  const buckets = new Map()

  for (const item of items) {
    const names =
      Array.isArray(item?.activityTypes) && item.activityTypes.length
        ? item.activityTypes
        : [item?.activityType || item?.activityLabel || 'other']

    for (const name of names) {
      const key = name || 'other'
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(item)
    }
  }

  const ordered = []
  for (const name of preferredOrder) {
    if (buckets.has(name) && !ordered.includes(name)) ordered.push(name)
  }
  for (const key of buckets.keys()) {
    if (!ordered.includes(key)) ordered.push(key)
  }

  return ordered.map((type) => ({
    type,
    label: type === 'other' ? 'Project Tracks' : activityGroupLabel(type),
    entries: buckets.get(type),
  }))
}
