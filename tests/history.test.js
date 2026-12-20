import test from 'node:test'
import assert from 'node:assert/strict'
import { createHistory } from '../src/history.js'

const state = (lens,x=0,director=false) => ({director,lens,pose:{from:[x,1,2]}})

test('Undo steps back through edits and ignores view switches', () => {
  const history = createHistory(state(35))
  assert.equal(history.undo(),undefined)
  history.commit(state(35,0,true))
  assert.equal(history.size,0)
  history.commit(state(50,0,true))
  history.commit(state(85,0,true))
  assert.equal(history.size,2)
  assert.deepEqual(history.undo(),state(50,0,true))
  assert.deepEqual(history.undo(),state(35,0,true))
  assert.equal(history.size,0)
})

test('A burst of camera moves is one step, and history is bounded', () => {
  const history = createHistory(state(35),3)
  for (const [x,time] of [[1,0],[2,100],[3,200]]) history.commit(state(35,x),true,time)
  assert.equal(history.size,1)
  history.commit(state(35,4),true,900)
  assert.equal(history.size,2)
  assert.equal(history.undo().pose.from[0],3)
  history.commit(state(35,5),true,950)
  assert.equal(history.size,2)
  for (let mm=1; mm<9; mm++) history.commit(state(mm))
  assert.equal(history.size,3)
})
