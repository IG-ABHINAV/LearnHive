// Explicit practice answers only. Never persist a name, time, account, or score.
// An independent page load starts an empty practice courtyard.
export const topics = Object.freeze(['Grid layout', 'Queue timing', 'Image budgets'])
const attempts = new Map()
const watchers = new Set()
export function recordPractice(topic, passed) {
  if (!topics.includes(topic) || typeof passed !== 'boolean') return false
  attempts.set(topic, passed)
  for (const refresh of watchers) refresh()
  return true
}
export function observePractice(refresh) {
  watchers.add(refresh)
  return () => watchers.delete(refresh)
}
export function courtyard() {
  return topics.map(name => ({name, state: !attempts.has(name) ? 'Not tried' :
    attempts.get(name) ? 'Last check passed' : 'Try again'}))
}
export function clearPractice() {
  attempts.clear()
  for (const refresh of watchers) refresh()
}

const line = value => typeof value === 'string' ? value.trim() : ''
export function prerequisites(course) {
  const raw = course?.prerequisites
  const declared = (Array.isArray(raw) ? raw : [raw]).map(line).filter(Boolean)
  if (declared.length) return [...new Set(declared)]
  // This version of the public course schema may only have a description.
  // Never infer a prerequisite from its topic, level or instructor.
  const matches = line(course?.description).split(/\r?\n/).map(row =>
    row.match(/^\s*pre[- ]?requisites?\s*:\s*(.+)$/i)?.[1]?.trim())
  return [...new Set(matches.filter(Boolean))]
}

function bounded(value,min,max) {
  const s=String(value)
  return /^\d{1,4}$/.test(s) && +s>=min && +s<=max ? +s : 0
}
// Allocate work continuously, rather than dropping partial lessons at week
// boundaries. Use actual subsection durations in seconds when supplied.
export function planStudy({minutes,count,estimate,review,lessons}) {
  const budget=bounded(minutes,5,1680)
  const length=Array.isArray(lessons)?lessons.length:bounded(count,1,500)
  const fallback=bounded(estimate,1,600)
  const extra=String(review)==='0' ? 0 : bounded(review,1,120)
  if (!budget || !length || length>500 || (!extra && String(review)!=='0')) return null
  let total=0, estimated=0
  const parts=[]
  for (let i=0; i<length; i++) {
    const item=lessons?.[i]
    const raw=item?.seconds
    const seconds=/^\d+(\.\d+)?$/.test(String(raw)) ? Number(raw) : 0
    const known=seconds>0 && seconds<=86400
    if (!known && !fallback) return null
    if (!known) estimated++
    const start=total
    total+=(known ? Math.ceil(seconds/60) : fallback)+extra
    parts.push({title:line(item?.title)||'Lesson '+(i+1),start,end:total})
  }
  return {budget,total,estimated,weeks:Math.ceil(total/budget),parts}
}
export function studyWeek(plan, week) {
  if (!plan || !Number.isInteger(week) || week<1 || week>plan.weeks) return []
  const a=(week-1)*plan.budget, b=a+plan.budget
  return plan.parts.filter(row=>row.end>a && row.start<b).map(row=>({
    title:row.title, minutes:Math.min(b,row.end)-Math.max(a,row.start),
    continued:row.start<a, carries:row.end>b
  }))
}
export function remainingLessons(rows, course) {
  const durations = new Map()
  for (const section of Array.isArray(course?.courseContent) ? course.courseContent : []) {
    for (const lesson of Array.isArray(section?.subSection) ? section.subSection : []) {
      if (lesson?._id) durations.set(lesson._id,lesson.timeDuration)
    }
  }
  return rows.filter(row=>!row.complete).map(row=>({title:row.title,seconds:durations.get(row.id)}))
}
export function clockRemaining(end, now) {
  return Math.max(0,Math.ceil((end-now)/1000))
}

export function lastPoint(rows,lesson) {
  return rows.find(row=>row?.lesson===lesson?._id && !!row?.lesson &&
    Number.isSafeInteger(row.time) && row.time>=0)
}
