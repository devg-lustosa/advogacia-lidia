// Caminho de uma imagem da pasta public/img respeitando o endereço base do site
// (no GitHub Pages o site não fica na raiz do domínio, então "/img/..." quebraria).
export const img = (nome) => `${import.meta.env.BASE_URL}img/${nome}`
