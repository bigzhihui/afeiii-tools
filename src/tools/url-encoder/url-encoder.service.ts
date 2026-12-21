export function encodeValue(text: string, form: boolean) {
  if (form) {
    // Serialize one value only. A literal plus must stay distinct from a space.
    return new URLSearchParams([['', text]]).toString().slice(1);
  }
  return encodeURIComponent(text);
}

export function decodeValue(text: string, form: boolean) {
  return decodeURIComponent(form ? text.replace(/\+/g, ' ') : text);
}
