// Course lists are public. Completion is never inferred from a field note,
// bookmark, quiz answer, course progress percentage, or local storage.
export const textOf = v => typeof v === 'string' ? v.trim() : ''
const safe = v => typeof v === 'string' && /^[a-z0-9_-]{1,128}$/i.test(v) && !/^demo-/i.test(v)
const id = v => safe(v?._id) ? v._id : ''
const rows = v => Array.isArray(v) ? v : []
const real = c => id(c) && !c.isDemo && !c.sample && textOf(c.courseName) &&
  (c.status === 'Published' || !Object.prototype.hasOwnProperty.call(c, 'status'))

export function directory(categories, courses) {
  const live = rows(courses).filter(real)
  const subjects = [{id:'*',name:'All courses',courses:live}]
  const byId = new Map()
  for (const c of rows(categories)) {
    const name = textOf(c?.name)
    if (!id(c) || !name || c.isDemo || byId.has(c._id)) continue
    const entry = {id:c._id,name,courses:[]}
    byId.set(c._id,entry)
    subjects.push(entry)
  }
  for (const c of live) byId.get(c.category?._id || c.category)?.courses.push(c)
  return subjects
}

export function enrollment(list) {
  return rows(list).filter(real).map(c => ({_id:c._id,name:textOf(c.courseName)}))
}

export function passport(data, courseId, userId) {
  const c = data?.courseDetails
  if (!real(c) || c._id !== courseId || !safe(userId) ||
      !rows(c.studentsEnrolled).some(person => (person?._id || person) === userId) ||
      !Array.isArray(data.completedVideos) || !Array.isArray(c.courseContent)) return null
  const done = new Set(data.completedVideos.filter(safe))
  const found = new Set()
  const lessons = []
  for (const section of c.courseContent) {
    if (!id(section)) continue
    for (const lesson of rows(section.subSection)) {
      if (!id(lesson) || lesson.isDemo || found.has(lesson._id)) continue
      found.add(lesson._id)
      lessons.push({
        id:lesson._id,
        title:textOf(lesson.title) || 'Lesson ' + (lessons.length+1),
        complete:done.has(lesson._id),
        path:'/view-course/' + courseId + '/section/' + section._id + '/sub-section/' + lesson._id
      })
    }
  }
  return lessons
}

export function wordExercise(course) {
  const copy = textOf(course?.description) || textOf(course?.courseName)
  const hits = [...copy.matchAll(/[\p{L}\p{M}]+/gu)]
  if (!hits.length) return null
  const target = hits.reduce((a,b) => b[0].length > a[0].length ? b : a)
  const start = target.index, end = start + target[0].length
  return {
    prompt:(start > 100 ? '…' : '') + copy.slice(Math.max(start-100,0),start) + '____' +
      copy.slice(end,end+100) + (copy.length > end+100 ? '…' : ''),
    answer:target[0]
  }
}

export const sampleLessons = [
  ['Web Development','Flexible grids let content adapt when a screen changes size.'],
  ['Data Science','The median is the middle value of a sorted list with an odd number of entries.'],
  ['DevOps','A rollback returns an application to an earlier release.'],
  ['UI UX Design','Contrast helps readers distinguish text from its background.'],
  ['Product Management','Interviews help teams discover the problem behind a request.'],
  ['Cybersecurity','A passkey can replace a password when signing in.'],
  ['Mobile Development','A local cache can keep recent pages available offline.'],
  ['Career Skills','An interview example is stronger when it explains a decision and its outcome.'],
].map(([name,description],i) => ({id:'sample:'+i,name,sample:true,
  courses:[{_id:'sample:'+i,courseName:name,description,isDemo:true}]}))

export const targetPath = subject => subject.id === '*' ? '/catalog' :
  '/catalog/' + encodeURIComponent(subject.name) + (subject.sample ? '?sample=1' : '')

export function dialAngle(index, length) {
  return length > 1 ? -68 + 136 * index / (length-1) : 0
}

export const markKey = user => 'lh-reading-mark:v1:' + (safe(user) ? user : 'guest')
export function readMark(user) {
  try {
    const value = localStorage.getItem(markKey(user))
    return safe(value) ? value : ''
  } catch { return '' }
}
export function writeMark(user, courseId) {
  if (courseId && !safe(courseId)) return false
  try {
    if (courseId) localStorage.setItem(markKey(user),courseId)
    else localStorage.removeItem(markKey(user))
    return readMark(user) === courseId
  } catch { return false }
}
