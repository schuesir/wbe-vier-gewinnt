// SJDON renderer for the browser (practical 11, task 1). The graded version
// (wbe-10-render) returns an HTML string; this one builds real DOM nodes.
//
// A SJDON node is a string or number (text) or an array: the tag name first,
// then attribute objects (merged, anywhere but at the front) and children.

const isAttributes = item =>
  item !== null && typeof item === "object" && !Array.isArray(item)

// Builds the DOM tree for element and appends it to parent.
function renderSJDON(element, parent) {
  if (typeof element === "string" || typeof element === "number") {
    parent.appendChild(document.createTextNode(String(element)))
    return
  }
  if (!Array.isArray(element)) return

  const [tag, ...rest] = element
  const node = document.createElement(tag)
  const attributes = Object.assign({}, ...rest.filter(isAttributes))
  for (const [name, value] of Object.entries(attributes)) {
    node.setAttribute(name, value)
  }
  for (const child of rest.filter(item => !isAttributes(item))) {
    renderSJDON(child, node)
  }
  parent.appendChild(node)
}
