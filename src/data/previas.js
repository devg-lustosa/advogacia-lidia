// Prévia minúscula (18 px de largura, menos de 0,3 KB) de cada foto: aparece borrada na moldura
// enquanto a foto de verdade não termina de baixar, para o quadro nunca ficar vazio.
// Trocou a foto? Gere a prévia de novo: ffmpeg -i foto.png -vf scale=18:-2 -quality 40 previa.webp
export const previas = {
  'foto-escritorio': 'data:image/webp;base64,UklGRsQAAABXRUJQVlA4ILgAAACQBACdASoSACAAPu1kqU2ppaQiMAgBMB2JZQC7ABD5Z48YMduUS2IbwJVCNGAA/Ryj7MeMO750LdVBTzLB44GSMeeiEHxGsPewqIYQE4TdzMR70F7fYpF8XCxTaUjrAnvfYPsf6v7+2LBfDhaF2gvnOZGd2hvKlSaNqiuMdT0+HlWvlgeW4sJiBRtidD4EHIB+81GAcEGCvOdARphDL4uE/FSc4cONaLF7Xq/FTd6w46hFxYjzgAAA',
  'foto-juri': 'data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAADQBACdASoSABwAPu1mqk2ppaQiMAgBMB2JZwDA3BQ/rdfUeW/+wqcIsG0T3z33AAD0NJWsj59PDGcQjg6f+KUCw6cKm815t9qTwzJtC+kfYIVKNKnNf/MHo2Ag+xg/CsF+faMh4gulp1FtkT+gfSFhQrg/EjQyxy68bvrdiyUK9Vl5/eokED1FIAAAAA==',
  'foto-delegacia': 'data:image/webp;base64,UklGRu4AAABXRUJQVlA4IOIAAADQBQCdASoSACAAPu1kqU2ppaQiMAgBMB2JZQDJFvA99PtGLd/pgZkVntdI7Blcx0xVDSy99/OcAM4Np77Ky0bluBWUNqVgP+uGfKQvT+rrN31SkpPCOgui4SUAWdy69FbgbC5lQhSvVlrhub54LmOmJtDFCF60Jq0E/8xIIBO3oLU6R4zoxpU3++Xx2sECTK1iumbOlu3zvPvgB61kW4xomSrKnMxcRhDX9XUY1qi2L19ef+4b6r1vWWdUlH+uaU9z6FU8Wsvm1hn9GubN4XaYy2V2xF2yptc81WvaXgalQAAA',
}