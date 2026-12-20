// Caminho de uma imagem da pasta public/img respeitando o endereço base do site
// (no GitHub Pages o site não fica na raiz do domínio, então "/img/..." quebraria).
export const img = (nome) => `${import.meta.env.BASE_URL}img/${nome}`

// Imagem decorativa que só existe em alguns tamanhos de tela: nos outros o navegador recebe este
// quadradinho vazio (num <source media>) em vez de baixar o arquivo à toa.
export const VAZIO = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
