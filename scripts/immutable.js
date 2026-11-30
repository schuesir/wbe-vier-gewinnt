// Non-destructive updates (practical 12, task 2). Both functions return a new
// array or object and leave the original unchanged. The copy is shallow: all
// other entries keep their references, so unchanged parts are shared.

// New array like lst, with val at position idx.
function setInList(lst, idx, val) {
  const copy = [...lst]
  copy[idx] = val
  return copy
}

// New object like obj, with attribute attr set to val.
function setInObj(obj, attr, val) {
  return { ...obj, [attr]: val }
}
