const assert = require('node:assert/strict')
const valid = []
for (let first = 0; first < 64; first++) {
  let above = 0, row = first
  for (let y = 0; y < 6; y++) {
    const below = (above ^ row ^ (row << 1) ^ (row >> 1)) & 63
    above = row
    row = below
  }
  if (row === 0) valid.push(first)
}
assert.deepEqual(valid, [0])
console.log('6x6 cross matrix verified. Only the zero null pattern survives.')
