// Some responses contain stored JSON strings, others already return lists.
export function courseList(value) {
  if (Array.isArray(value)) return value
  if (typeof value !== "string" || !value.trim()) return []
  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed)) return parsed
  } catch {
    // Plain legacy text is still editable.
  }
  return [value]
}
