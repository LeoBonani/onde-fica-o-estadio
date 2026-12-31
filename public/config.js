/* ===== CONFIGURAÇÃO · chave da ArcGIS/Esri =====
   Cole entre as aspas a chave pública da ArcGIS (API key), restrita ao
   domínio do jogo na Cloudflare e com permissão só de Mapas Base
   (basemaps, incluindo os Static Basemap Tiles).

   Este arquivo é só seu: nas atualizações do jogo, troque index.html,
   style.css, jogo.js e estadios.js à vontade — o config.js com a sua
   chave fica como está e não é apagado.

   Com a chave vazia, ou se a API falhar, o jogo usa as imagens locais
   de reserva (pasta assets/) e continua jogável. */
const ARCGIS_API_KEY = "";
