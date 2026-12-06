import { mkdirSync, writeFileSync } from 'node:fs'

// Ilustraciones locales de ejemplo; no son evidencias de incidentes reales.
const escenas = {
  baches: '<ellipse cx="355" cy="287" rx="118" ry="43" fill="#48505a"/><path d="m245 278 42-31 55 9 51-5 68 30-24 28-102 12-64-14Z" fill="#393e40"/><ellipse cx="355" cy="288" rx="76" ry="22" fill="#a2b5b8"/><path d="m237 271-36-12m239 36 43 20m-159-68-12-23" stroke="#424b50" stroke-width="4"/>',
  luminarias: '<path d="M350 290V74q0-22 24-22h55" stroke="#44586a" stroke-width="12" fill="none"/><path d="m405 48 48 0 12 20h-68Z" fill="#263849"/><path d="M340 297h22" stroke="#263849" stroke-width="18"/><path d="m416 26 7-13m39 20 12-8" stroke="#526477" stroke-width="3"/>',
  basura: '<rect x="262" y="201" width="78" height="89" rx="9" fill="#39786c"/><path d="M251 200h99m-66-12h38" stroke="#24574e" stroke-width="12"/><path d="M368 237q-42 2-47 35t46 22q51 8 48-20t-47-37Z" fill="#39444d"/><path d="m356 239 12-15 12 15" fill="#263139"/><path d="m418 250 52 9-3 39-51-8Z" fill="#b88b56"/><path d="m215 271 29-9 12 28-30 7Z" fill="#e8e1d3"/>',
  agua: '<path d="M240 216h89v61h47" fill="none" stroke="#607d8b" stroke-width="23"/><path d="m324 243 13-11-8-9" stroke="#263849" stroke-width="4" fill="none"/><path d="M335 242q58-60 89 6M335 244q43-23 54 31" stroke="#67b6db" stroke-width="6" fill="none"/><ellipse cx="399" cy="295" rx="99" ry="24" fill="#7ec3dd"/><ellipse cx="395" cy="293" rx="57" ry="10" fill="none" stroke="#b9e3ee" stroke-width="3"/>',
  senalizacion: '<g transform="rotate(57 340 285)"><path d="M340 285V130" stroke="#788796" stroke-width="12"/><path d="m309 66 62 0 35 35v62l-35 35h-62l-35-35v-62Z" fill="#b64242" stroke="#fff" stroke-width="5"/><text x="340" y="145" fill="white" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="middle">PARE</text></g>',
  accesibilidad: '<path d="m208 305 75-109h143l76 109Z" fill="#a3adb2" stroke="#74838b" stroke-width="3"/><path d="m355 200-23 39 32 18-30 24 13 24" fill="none" stroke="#49565f" stroke-width="7"/><path d="M226 280V180h48m208 100V180h-48" fill="none" stroke="#526b7c" stroke-width="7"/><path d="m270 279 24-37m115 37-24-37" stroke="#d7dfe2" stroke-width="4"/>',
}

const destino = new URL('../public/mock/', import.meta.url)
mkdirSync(destino, { recursive: true })
for (const [categoria, escena] of Object.entries(escenas)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#dcebf2"/><rect y="183" width="640" height="177" fill="#909da6"/>
  <path d="M0 181h640v39H0Z" fill="#cbd4d7"/><path d="M0 220h640" stroke="#b6c2c8" stroke-width="6"/>
  <rect x="25" y="65" width="140" height="117" fill="#d6bf9f"/><rect x="185" y="87" width="145" height="95" fill="#b6cbbf"/>
  <rect x="460" y="60" width="154" height="122" fill="#d8c8b5"/><g fill="#547080"><path d="M44 87h35v40H44Zm60 0h35v40h-35Zm101 18h32v34h-32Zm60 0h32v34h-32Zm215-23h37v40h-37Zm58 0h37v40h-37Z"/></g>
  <path d="M88 182v-40h35v40m384 0v-42h37v42" fill="#6e817e"/><path d="M412 183V82" stroke="#89775c" stroke-width="9"/>
  <circle cx="411" cy="66" r="44" fill="#769c7e"/><circle cx="389" cy="85" r="26" fill="#85a88a"/>
  <path d="M20 335h85m430 0h85" stroke="#e2d5a1" stroke-width="7"/>
  ${escena}<rect x="16" y="16" width="150" height="25" rx="5" fill="#ffffffd9"/><text x="91" y="33" text-anchor="middle" font-size="12" font-family="sans-serif" fill="#173a58">IMAGEN DE EJEMPLO</text></svg>`
  writeFileSync(new URL(`${categoria}.svg`, destino), svg)
}
console.log('Imágenes mock listas: 6 categorías. Los datos se cargan automáticamente con crearDatosMock().')
