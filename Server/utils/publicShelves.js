// The course detail route also populates users and media. Never use it to
// compare public listings. Project just the names and duration components.
const clean = value => typeof value === 'string' ? value.trim() : ''
const list = value => Array.isArray(value) ? value : []
function publicShelf(record) {
  const sections = list(record.courseContent)
  let seconds = 0, complete = sections.length > 0
  for (const section of sections) {
    const lessons = list(section?.subSection)
    if (!lessons.length) complete = false
    for (const lesson of lessons) {
      const raw = lesson?.timeDuration
      const value = typeof raw === 'number' || /^\d+(\.\d+)?$/.test(clean(raw)) ? Number(raw) : NaN
      if (!Number.isFinite(value) || value <= 0) complete = false
      else seconds += value
    }
  }
  return {
    _id:String(record._id), status:'Published', courseName:clean(record.courseName),
    syllabus:sections.map(s=>clean(s?.sectionName)).filter(Boolean),
    durationSeconds:complete && Number.isSafeInteger(Math.ceil(seconds)) ? Math.ceil(seconds) : null,
    level:clean(record.level),
    prerequisites:list(record.prerequisites).map(clean).filter(Boolean).join(' · ') || clean(record.prerequisites)
  }
}

module.exports = async function publicShelves(Course, query, res) {
  const ids = typeof query === 'string' ? query.toLowerCase().split(',') : []
  if (ids.length!==2 || ids[0]===ids[1] || ids.some(id=>!/^[0-9a-f]{24}$/.test(id))) {
    return res.status(400).json({success:false,message:'Choose two different courses.'})
  }
  const records = await Course.find(
    { _id:{ $in:ids },status:'Published' },
    { courseName:1, status:1, courseContent:1, level:1, prerequisites:1 }
  ).populate({path:'courseContent',select:'sectionName subSection -_id',
    populate:{path:'subSection',select:'timeDuration -_id'}}).lean().exec()
  const data = records.filter(r=>r?.status==='Published' && ids.includes(String(r._id))).map(publicShelf)
  return res.status(200).json({success:true,shelves:true,data})
}
