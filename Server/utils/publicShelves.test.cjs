const test = require('node:test')
const assert = require('node:assert/strict')
const publicShelves = require('./publicShelves')
const a='1'.repeat(24), b='2'.repeat(24)
function response(){return {status(n){this.code=n;return this},json(v){this.body=v;return this}}}
test('shelf size and identifiers are bounded before any database access',async()=>{
  for(const value of [null,[],{},a,a+','+a,a+',bad',a+','+b+','+b,'__proto__']) {
    const res=await publicShelves(null,value,response())
    assert.equal(res.code,400)
  }
})
test('only the two published projections are considered, with explicit field minimization',async()=>{
  const source={_id:a,status:'Published',courseName:'Data',studentsEnrolled:['NOT_PUBLIC'],instructor:'NOT_PUBLIC',
    courseContent:[{sectionName:'Graphs',subSection:[{videoUrl:'NOT_PUBLIC',timeDuration:'61.3'}]}]}
  const Course={find(query,fields){
    assert.equal(query.status,'Published')
    assert.equal(query._id.$in.join(','),a+','+b)
    assert.equal(Object.keys(fields).sort().join(','),'courseContent,courseName,level,prerequisites,status')
    return {populate(o){
      assert.equal(o.select,'sectionName subSection -_id')
      assert.equal(o.populate.select,'timeDuration -_id')
      return this
    },lean(){return this},exec:async()=>[source,{...source,_id:b,status:'Draft'},{...source,_id:b,status:undefined},
      {...source,_id:'3'.repeat(24)},{...source,_id:b,courseContent:[{subSection:[{timeDuration:'10'},{}]}]}]}
  }}
  const res=await publicShelves(Course,a+','+b,response())
  assert.equal(res.code,200)
  assert.equal(res.body.data.length,2)
  assert.equal(res.body.data[0].durationSeconds,62)
  assert.equal(res.body.data[1].durationSeconds,null)
  assert.equal(res.body.data[0].syllabus[0],'Graphs')
  assert.equal(JSON.stringify(res.body).includes('NOT_PUBLIC'),false)
})
