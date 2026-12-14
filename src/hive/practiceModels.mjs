// Small authored examples, not live classes or claims about the device.
export const topics = [
  {
    title: 'Grid layout', project: 'Field guide to campus birds',
    intro: 'Fit six picture cards into a 360 px shelf. Gaps are between cards; there is no outer padding.',
    knobs: [['Columns', 1, 6, 1, ''], ['Gap', 0, 30, 2, 'px']],
    frames: [
      [[2, 12], 'Two columns share the shelf. Subtract one 12 px gap: each card gets 174 px.'],
      [[3, 12], 'Three columns need two gaps. The cards shrink to 112 px, but six pictures now fit in two rows.'],
      [[3, 24], 'Doubling the gap takes 24 more pixels from the cards. At 104 px each, check whether captions still fit.']
    ],
    formula: '(360 − (columns − 1) × gap) ÷ columns = card width',
    tasks: [
      ['Make a spacious two-column album.', [1, 0], [2, 16]],
      ['Keep six captions readable in exactly two rows.', [4, 22], [3, 12]]
    ],
    takeaway: 'The field guide reserves 12 px between cards. Reducing the column count would make pictures larger but add another row.'
  },
  {
    title: 'Queue timing', project: 'Campus print desk',
    intro: 'Twelve identical jobs arrive together. Each printer handles one at a time, with no setup or handoff delay.',
    knobs: [['Printers', 1, 5, 1, ''], ['Time per job', 1, 8, 1, 's']],
    frames: [
      [[1, 4], 'One printer works through all twelve jobs. At four seconds per job, the queue finishes in 48 seconds.'],
      [[3, 4], 'Three printers share the load in four rounds. The last job finishes after 16 seconds.'],
      [[5, 4], 'Five printers need three rounds, even though the last round has only two jobs. Always round the number of rounds up.']
    ],
    formula: 'Round up (12 ÷ printers) × seconds per job = finish time',
    tasks: [
      ['Meet an 18-second deadline with a fixed print quality.', [1, 4], [3, 4]],
      ['Finish a high-quality run in 18 seconds on a limited budget.', [2, 4], [4, 6]]
    ],
    takeaway: 'Four printers complete three rounds in 18 seconds. A fifth printer still needs three rounds, so it buys no time here.'
  },
  {
    title: 'Image budgets', project: 'Reading list covers',
    intro: 'Estimate the first download of equally sized book covers. Ignore caching and all other page content.',
    knobs: [['Covers', 1, 8, 1, ''], ['Size per cover', 25, 250, 25, 'KB']],
    frames: [
      [[4, 150], 'Four covers at 150 KB each require 600 KB. The dotted line marks a 500 KB budget.'],
      [[4, 75], 'Smaller files halve the estimate to 300 KB with the same number of covers. Check the picture quality separately.'],
      [[6, 75], 'Now include two more covers. At 450 KB total, the shelf still has 50 KB to spare.']
    ],
    formula: 'Covers × size per cover = total download',
    tasks: [
      ['Build a four-cover shelf within 500 KB.', [3, 175], [4, 100]],
      ['Fit a full six-cover set into a tighter first load.', [4, 150], [6, 75]]
    ],
    takeaway: 'Six covers use 450 KB at 75 KB each. The remaining 50 KB is a buffer, not a guarantee of page load speed.'
  }
]

export function readout(topic, values) {
  const spec = topics[topic]
  if (!Number.isInteger(topic) || !spec || !Array.isArray(values) || values.length !== 2 ||
      !spec.knobs.every(([,lo,hi,step], i) => Number.isInteger(values[i]) &&
        values[i] >= lo && values[i] <= hi && (values[i] - lo) % step === 0)) return null
  const [a, b] = values
  if (topic === 0) {
    const width = (360 - b * (a - 1)) / a, rows = Math.ceil(6 / a)
    return { width, rows, text: Number(width.toFixed(1)) + ' px per card · ' + rows + (rows === 1 ? ' row' : ' rows') }
  }
  if (topic === 1) {
    const rounds = Math.ceil(12 / a), seconds = rounds * b
    return { rounds, seconds, text: rounds + ' rounds · ' + seconds + ' s to finish' }
  }
  const kb = a * b
  return { kb, text: kb + ' KB total · ' + Math.abs(500 - kb) + (kb > 500 ? ' KB over' : ' KB spare') }
}

export function assess(topic, tier, values) {
  const result = readout(topic, values)
  if (!result || (tier !== 0 && tier !== 1)) return []
  const [a, b] = values
  if (topic === 0) return tier
    ? [['Exactly two rows', result.rows === 2], ['Cards at least 110 px wide', result.width >= 110], ['Gap at least 12 px', b >= 12]]
    : [['Exactly two columns', a === 2], ['Gap at least 16 px', b >= 16], ['Cards at least 170 px wide', result.width >= 170]]
  if (topic === 1) return tier
    ? [['At most four printers', a <= 4], ['At least 6 s per job', b >= 6], ['Finish within 18 s', result.seconds <= 18]]
    : [['At most three printers', a <= 3], ['Exactly 4 s per job', b === 4], ['Finish within 18 s', result.seconds <= 18]]
  return tier
    ? [['Show all six covers, no extras', a === 6], ['Allow at least 75 KB each', b >= 75], ['Stay within 500 KB', result.kb <= 500]]
    : [['Show exactly four covers', a === 4], ['Allow at least 100 KB each', b >= 100], ['Stay within 500 KB', result.kb <= 500]]
}
