import {directory, targetPath, textOf} from './campusStudy.mjs'

// Match explicit public metadata, not guessed skills, levels or outcomes.
const goals = [
  ['Build a website', /\b(html|css|react|web|websites?|frontend|front.end|javascript)\b/i],
  ['Explain data', /\b(data|pandas|statistics|sql|charts?|analytics|visuali[sz]ation)\b/i],
  ['Design an interface', /\b(figma|ui|ux|interfaces?|usability|prototyping)\b/i],
  ['Ship an application', /\b(android|ios|mobile|deployment|devops|flutter|docker|cloud)\b/i],
  ['Build with AI', /\b(ai|ml|machine learning|neural|nlp|llms?|deep learning)\b/i],
  ['Prepare for an interview', /\b(interviews?|career|resume|placement|portfolio)\b/i],
  ['Explore a new subject', /.+/],
]
export function outcomeRoutes(groups) {
  const courses=directory([],groups?.[0]?.courses)[0].courses
  const subjects=(groups || []).slice(1).filter(s=>s && !s.sample && textOf(s.name) &&
    s.courses?.some(c=>courses.some(item=>item._id===c?._id)))
  return goals.map(([name,test])=>{
    const links=subjects.filter(s=>test.test(s.name)).map(s=>({label:s.name,path:targetPath(s),type:'Subject'}))
    for (const c of courses) {
      const bySubject=subjects.find(s=>s.id===(c.category?._id || c.category) && test.test(s.name))
      if (bySubject || test.test([c.courseName,textOf(c.description),textOf(c.whatWillYouLearn)].join(' '))) {
        links.push({label:c.courseName,path:'/courses/'+encodeURIComponent(c._id),type:'Course'})
      }
    }
    return {name,links}
  }).filter(g=>g.links.length)
}

const textList=v=>Array.isArray(v)?v.map(textOf).filter(Boolean).join(' · '):textOf(v)
export function comparison(course,record) {
  const extra=record?._id===course._id && record.status==='Published' && !record.isDemo && !record.sample ? record : {}
  const field=k=>textList(extra[k]) || textList(course[k])
  const duration=extra.durationSeconds ?? course.durationSeconds
  const timed=Number.isSafeInteger(duration) && duration>0
    ? [Math.floor(duration/3600)+'h',Math.floor(duration%3600/60)+'m',duration%60+'s'].filter(part=>part[0]!=='0').join(' ')
    : field('totalDuration')
  return [['Syllabus',field('syllabus')],['Level',field('level')],
    ['Duration',/NaN|Infinity|^0+[hms]$/i.test(timed)?'':timed],['Prerequisites',field('prerequisites')]]
    .map(([name,value])=>[name,value || 'Unavailable'])
}
export function comparisonQuery(left,right) {
  if(![left,right].every(c=>c && !c.isDemo && !c.sample && c.status==='Published' &&
      typeof c._id==='string' && /^[a-f0-9]{24}$/i.test(c._id)))return ''
  return left._id.toLowerCase()===right._id.toLowerCase()?'':left._id+','+right._id
}

// These self-contained examples are authored practice, not course claims.
// Ground each choice in a concrete fact, demonstration or worked example.
const cards=[
  [/\b(web|css|html|frontend|react)\b/i,'A 500 px panel has a child set to 50% of its width.',
    'The child will always be 250 px, even after the panel shrinks to 300 px.',false,
    'Half of 300 px is 150 px. Percent widths respond to the containing block.'],
  [/\b(statistics|data|analytics)\b/i,'The sorted observations are 2, 3 and 100.',
    'The median is 3 even though the mean is 35.',true,
    'The middle observation is 3. The very large final value raises the mean, not the median.'],
  [/\b(devops|deployment|cloud|docker)\b/i,'Release B changed stored records. A rollback replaces only its application files with release A.',
    'The rollback also restores the old records.',false,
    'Only files changed. Recovering the records requires a separate data recovery step.'],
  [/\b(ui|ux|figma|usability)\b/i,'Two error states differ only in color. A learner cannot distinguish those colors.',
    'Adding an error label gives the learner another way to tell the states apart.',true,
    'Text communicates the error independently of the hue. A color swap alone does not.'],
  [/\b(product|research)\b/i,'Three of five interviewees ask for a dark theme.',
    'This proves 60% of all future users want the theme.',false,
    'Three out of five describes this small group. No representative sample was established.'],
  [/\b(cybersecurity|authentication|passkeys?)\b/i,'A site lets you sign in with either a passkey or a password.',
    'Choosing the passkey requires typing the website password as well.',false,
    'The alternatives are joined by “or”. A local screen lock is not the website password.'],
  [/\b(mobile|android|ios|flutter)\b/i,'A reader saves three chapters locally but not the fourth. The connection drops.',
    'The first three chapters can remain available while chapter four is unavailable.',true,
    'A local cache can serve saved content. It cannot fetch a missing chapter while offline.'],
  [/\b(career|interviews?|resume|placement)\b/i,'Two teams report success. One gives an outcome, measurement method and time window; one says “improved”.',
    'The first result is easier to check.',true,
    'A stated measure and time window make a result testable, though they do not prove causation.'],
  [/.*/,'From memory you drew three steps of a four-step process. Looking back reveals the omitted step.',
    'Recognising the missing step means you recalled all four unaided.',false,
    'Recognition followed a cue. Try all four again later without looking.'],
  [/.*/,'One example works for two inputs. No other inputs have been tested.',
    'The example is evidence for those two cases, not proof for every possible input.',true,
    'A later counterexample could still reveal a limit. Try a boundary case next.'],
]
export function wallCards(course,topic) {
  const evidence=[textOf(course?.courseName),textOf(topic),textOf(course?.description)].join(' ')
  return cards.filter(([test])=>test.test(evidence)).map(([,example,claim,answer,why])=>({example,claim,answer,why}))
}
