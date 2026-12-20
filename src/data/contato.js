// Dados de contato da Dra. Lídia, usados em todas as seções.
export const contato = {
  nome: 'Lídia Sousa Pires',
  oab: 'OAB/PA 41.278',
  telefone: '(94) 99179-1744',
  whatsapp: '5594991791744',
  email: 'dralidiasousa41278@gmail.com',
  instagram: 'https://www.instagram.com/adv.lidiasousa',
  endereco: 'Rua Gerudes, 21, Centro, Redenção – PA',
  referencia: 'ao lado do Cartório de Notas',
  // Ponto no lote da Rua Gerudes, 21 marcado pela cliente (ajustado em 2026-12-20; antes
  // ficava uns 30 m ao sul, na esquina com a Av. Brasil)
  mapa: 'https://maps.google.com/maps?q=-8.031145%2C-50.028011&z=17&hl=pt-BR',
  // mesmo ponto, versão para o iframe do rodapé (sem chave de API)
  mapaEmbed: 'https://maps.google.com/maps?q=-8.031145%2C-50.028011&z=17&hl=pt-BR&output=embed',
  cep: '68550-000',
}
export const whatsappLink = (
  mensagem = 'Olá, Dra. Lídia Sousa! Vim pelo site e gostaria de agendar um atendimento.',
) => `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensagem)}`
