# Ranking global + arquivos separados — onde colocar

No repositório `LeoBonani/onde-fica-o-estadio`, a estrutura final fica assim:

```
onde-fica-o-estadio/
├── public/
│   ├── index.html        ← estrutura do jogo (leve)
│   ├── style.css         ← visual de ingresso
│   ├── jogo.js           ← regras, telas e ranking
│   ├── estadios.js       ← os 60 estádios
│   ├── config.js         ← SÓ a chave ArcGIS (cola uma vez)
│   ├── vendor/           ← Leaflet
│   └── assets/           ← imagens de reserva (só carregam se precisar)
├── src/
│   └── index.js          ← API do ranking global
├── wrangler.jsonc        ← configuração da Cloudflare
└── README.md             ← já existe, não mexe
```

## Passo a passo

1. Baixa o zip, extrai no PC.
2. Abre `public/config.js` no VS Code e cola tua chave ArcGIS entre
   as aspas do `ARCGIS_API_KEY`. Salva. (É a última vez: nas próximas
   atualizações esse arquivo não muda.)
3. No GitHub, entra no repositório e usa **Add file → Upload files**.
4. Arrasta as pastas `public` e `src` e o arquivo `wrangler.jsonc`,
   tudo de uma vez pra tela de upload.
5. **Commit changes** e espera a Cloudflare republicar (1–2 minutos).
6. Abre o jogo, joga uma partida e envia pro ranking pra testar.

O `index.html` antigo que está na raiz do repositório pode ficar lá
por enquanto — quem manda agora é o `public/index.html`. Depois que
confirmar que funciona, pode apagar o da raiz.

## O banco de dados

Não precisa criar nada na mão: o `wrangler.jsonc` pede um banco D1
chamado `onde-fica-o-estadio-ranking` e a Cloudflare cria ele sozinha
no deploy. A tabela do ranking também é criada sozinha na primeira
vez que alguém abrir o ranking. Custo: grátis no plano atual.

## Se algo der errado

- O jogo continua abrindo mesmo se o ranking falhar — ele mostra o
  ranking local de reserva.
- Se o deploy falhar, manda print do erro na Cloudflare pra Muse.
