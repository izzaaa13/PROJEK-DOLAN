export function inisialNama(nama) {
  const bagian = String(nama || '').trim().split(/\s+/).filter(Boolean)
  return bagian.slice(0, 2).map((kata) => kata[0]).join('').toUpperCase() || 'S'
}
