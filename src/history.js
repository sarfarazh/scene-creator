// Steps back through the director's changes. Switching views is not a change.
const key = ({director,...state}) => JSON.stringify(state,(name,value) => typeof value==='number' ? Math.round(value*1000) : value)

export function createHistory(initial,limit=100) {
  let last = initial, past = [], movedAt = -Infinity
  return {
    // Camera moves in quick succession, such as scroll ticks or key taps, share one step.
    commit(next,moved=false,now=0) {
      if (key(next)!==key(last)) {
        if (!(moved && now-movedAt<500)) past = [...past,last].slice(-limit)
        movedAt = moved ? now : -Infinity
      }
      last = next
    },
    undo() {
      if (!past.length) return
      movedAt = -Infinity
      return last = past.pop()
    },
    get size() { return past.length },
  }
}
