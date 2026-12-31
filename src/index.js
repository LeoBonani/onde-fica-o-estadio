// Onde Fica o Estádio? — API do ranking global (Cloudflare Worker + D1)
// O servidor recalcula a pontuação a partir dos palpites, então ninguém
// entra no ranking só inventando um número no navegador.

const ESTADIOS = [{"nome": "Vila Belmiro", "pais": "Brasil", "lat": -23.9509, "lng": -46.3388}, {"nome": "Maracanã", "pais": "Brasil", "lat": -22.9121, "lng": -43.2302}, {"nome": "MorumBIS", "pais": "Brasil", "lat": -23.6001, "lng": -46.7201}, {"nome": "Neo Química Arena", "pais": "Brasil", "lat": -23.5453, "lng": -46.4742}, {"nome": "Allianz Parque", "pais": "Brasil", "lat": -23.5275, "lng": -46.6784}, {"nome": "Pacaembu", "pais": "Brasil", "lat": -23.5489, "lng": -46.6651}, {"nome": "Mineirão", "pais": "Brasil", "lat": -19.8659, "lng": -43.9708}, {"nome": "Arena MRV", "pais": "Brasil", "lat": -19.9297, "lng": -44.0129}, {"nome": "Beira-Rio", "pais": "Brasil", "lat": -30.0655, "lng": -51.2359}, {"nome": "Arena do Grêmio", "pais": "Brasil", "lat": -29.9739, "lng": -51.1939}, {"nome": "Fonte Nova", "pais": "Brasil", "lat": -12.9786, "lng": -38.5041}, {"nome": "Barradão", "pais": "Brasil", "lat": -12.9193, "lng": -38.4281}, {"nome": "Castelão", "pais": "Brasil", "lat": -3.8073, "lng": -38.5224}, {"nome": "Arena Pernambuco", "pais": "Brasil", "lat": -8.0408, "lng": -35.0083}, {"nome": "Arruda", "pais": "Brasil", "lat": -8.0267, "lng": -34.8914}, {"nome": "Arena das Dunas", "pais": "Brasil", "lat": -5.8269, "lng": -35.2126}, {"nome": "Mangueirão", "pais": "Brasil", "lat": -1.3806, "lng": -48.4458}, {"nome": "Arena da Amazônia", "pais": "Brasil", "lat": -3.0837, "lng": -60.0282}, {"nome": "Arena Pantanal", "pais": "Brasil", "lat": -15.6036, "lng": -56.1214}, {"nome": "Mané Garrincha", "pais": "Brasil", "lat": -15.7835, "lng": -47.8992}, {"nome": "Serra Dourada", "pais": "Brasil", "lat": -16.699, "lng": -49.2341}, {"nome": "Arena da Baixada", "pais": "Brasil", "lat": -25.4484, "lng": -49.2769}, {"nome": "Couto Pereira", "pais": "Brasil", "lat": -25.4219, "lng": -49.2601}, {"nome": "São Januário", "pais": "Brasil", "lat": -22.8908, "lng": -43.2275}, {"nome": "Nilton Santos", "pais": "Brasil", "lat": -22.8932, "lng": -43.2923}, {"nome": "Wembley", "pais": "Inglaterra", "lat": 51.556, "lng": -0.2795}, {"nome": "Old Trafford", "pais": "Inglaterra", "lat": 53.4631, "lng": -2.2913}, {"nome": "Anfield", "pais": "Inglaterra", "lat": 53.4308, "lng": -2.9608}, {"nome": "Emirates Stadium", "pais": "Inglaterra", "lat": 51.5549, "lng": -0.1084}, {"nome": "Stamford Bridge", "pais": "Inglaterra", "lat": 51.4817, "lng": -0.191}, {"nome": "Etihad Stadium", "pais": "Inglaterra", "lat": 53.4831, "lng": -2.2004}, {"nome": "Camp Nou", "pais": "Espanha", "lat": 41.3809, "lng": 2.1228}, {"nome": "Santiago Bernabéu", "pais": "Espanha", "lat": 40.4531, "lng": -3.6883}, {"nome": "Metropolitano", "pais": "Espanha", "lat": 40.4362, "lng": -3.5995}, {"nome": "San Mamés", "pais": "Espanha", "lat": 43.2641, "lng": -2.9494}, {"nome": "San Siro", "pais": "Itália", "lat": 45.4781, "lng": 9.124}, {"nome": "Olímpico de Roma", "pais": "Itália", "lat": 41.9341, "lng": 12.4547}, {"nome": "Allianz Stadium", "pais": "Itália", "lat": 45.1096, "lng": 7.6413}, {"nome": "Signal Iduna Park", "pais": "Alemanha", "lat": 51.4926, "lng": 7.4519}, {"nome": "Allianz Arena", "pais": "Alemanha", "lat": 48.2188, "lng": 11.6247}, {"nome": "Olímpico de Berlim", "pais": "Alemanha", "lat": 52.5147, "lng": 13.2395}, {"nome": "Parc des Princes", "pais": "França", "lat": 48.8414, "lng": 2.253}, {"nome": "Stade de France", "pais": "França", "lat": 48.9244, "lng": 2.3601}, {"nome": "Johan Cruyff Arena", "pais": "Holanda", "lat": 52.3143, "lng": 4.9419}, {"nome": "Estádio da Luz", "pais": "Portugal", "lat": 38.7527, "lng": -9.1847}, {"nome": "Estádio do Dragão", "pais": "Portugal", "lat": 41.1618, "lng": -8.5839}, {"nome": "Celtic Park", "pais": "Escócia", "lat": 55.8497, "lng": -4.2055}, {"nome": "La Bombonera", "pais": "Argentina", "lat": -34.6356, "lng": -58.3647}, {"nome": "Monumental", "pais": "Argentina", "lat": -34.5453, "lng": -58.4498}, {"nome": "Centenario", "pais": "Uruguai", "lat": -34.8944, "lng": -56.1528}, {"nome": "Nacional de Santiago", "pais": "Chile", "lat": -33.4645, "lng": -70.6107}, {"nome": "Atanasio Girardot", "pais": "Colômbia", "lat": 6.2567, "lng": -75.5907}, {"nome": "Metropolitano de Barranquilla", "pais": "Colômbia", "lat": 10.9269, "lng": -74.8003}, {"nome": "Estádio Azteca", "pais": "México", "lat": 19.3029, "lng": -99.1505}, {"nome": "Rose Bowl", "pais": "Estados Unidos", "lat": 34.1613, "lng": -118.1676}, {"nome": "MetLife Stadium", "pais": "Estados Unidos", "lat": 40.8135, "lng": -74.0745}, {"nome": "Lusail", "pais": "Catar", "lat": 25.4208, "lng": 51.4904}, {"nome": "Nissan Stadium", "pais": "Japão", "lat": 35.51, "lng": 139.6063}, {"nome": "Soccer City", "pais": "África do Sul", "lat": -26.2347, "lng": 27.9826}, {"nome": "Melbourne Cricket Ground", "pais": "Austrália", "lat": -37.82, "lng": 144.9834}];
const ESCALAS = { diario: 14917, brasil: 4000, mundo: 14917 };

function json(dados, status = 200) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function garantirTabela(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS ranking (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    modo TEXT NOT NULL,
    data TEXT NOT NULL DEFAULT '',
    apelido TEXT NOT NULL,
    apelido_norm TEXT NOT NULL,
    pontos INTEGER NOT NULL,
    jogador_token TEXT NOT NULL,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  )`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_ranking_busca
    ON ranking (modo, data, pontos DESC)`).run();
  await db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_ranking_diario_token
    ON ranking (modo, data, jogador_token) WHERE modo = 'diario'`).run();
}

function hojeSaoPaulo() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function pontosDaRodada(modo, estadio, rodada) {
  if (rodada.semPalpite) return 0;
  const d = haversineKm(rodada.palpiteLat, rodada.palpiteLng, estadio.lat, estadio.lng);
  let pts = d <= 0.05 ? 5000 : Math.round(5000 * Math.exp(-10 * d / ESCALAS[modo]));
  pts -= 500 * rodada.dicasUsadas;
  return Math.max(0, pts);
}

async function listar(db, modo, data) {
  const { results } = await db.prepare(
    `SELECT apelido, pontos, criado_em FROM ranking
     WHERE modo = ? AND data = ? ORDER BY pontos DESC, criado_em ASC LIMIT 20`
  ).bind(modo, data).all();
  return results.map((r, i) => ({
    posicao: i + 1, apelido: r.apelido, pontos: r.pontos, criadoEm: r.criado_em,
  }));
}

async function posicaoDe(db, modo, data, pontos) {
  const row = await db.prepare(
    `SELECT COUNT(*) AS acima FROM ranking WHERE modo = ? AND data = ? AND pontos > ?`
  ).bind(modo, data, pontos).first();
  return (row?.acima ?? 0) + 1;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname !== "/api/ranking") return json({ ok: false, erro: "Rota não encontrada." }, 404);
    if (!env.DB) return json({ ok: false, erro: "Ranking ainda não configurado." }, 503);

    try {
      await garantirTabela(env.DB);

      if (request.method === "GET") {
        const modo = url.searchParams.get("modo") || "diario";
        if (!ESCALAS[modo]) return json({ ok: false, erro: "Modo inválido." }, 400);
        const data = modo === "diario" ? (url.searchParams.get("data") || hojeSaoPaulo()) : "";
        return json({ ok: true, modo, data, ranking: await listar(env.DB, modo, data) });
      }

      if (request.method !== "POST") return json({ ok: false, erro: "Método não permitido." }, 405);

      const corpo = await request.json().catch(() => null);
      if (!corpo) return json({ ok: false, erro: "Dados inválidos." }, 400);

      const modo = corpo.modo;
      if (!ESCALAS[modo]) return json({ ok: false, erro: "Modo inválido." }, 400);

      const apelido = String(corpo.apelido || "").trim().replace(/\s+/g, " ").slice(0, 24);
      if (apelido.length < 2) return json({ ok: false, erro: "Escolhe um apelido com pelo menos 2 letras." }, 400);

      const token = String(corpo.jogadorToken || "");
      if (!/^[A-Za-z0-9-]{16,80}$/.test(token)) return json({ ok: false, erro: "Jogador inválido." }, 400);

      const rodadas = Array.isArray(corpo.rodadas) ? corpo.rodadas : [];
      if (rodadas.length !== 5) return json({ ok: false, erro: "A partida precisa ter 5 rodadas." }, 400);

      const porNome = new Map(ESTADIOS.map((e) => [e.nome, e]));
      const vistos = new Set();
      let pontos = 0;
      for (const rodada of rodadas) {
        const estadio = porNome.get(rodada?.estadio);
        if (!estadio || vistos.has(estadio.nome)) return json({ ok: false, erro: "Estádio inválido ou repetido." }, 400);
        vistos.add(estadio.nome);
        if (modo === "brasil" && estadio.pais !== "Brasil") return json({ ok: false, erro: "Estádio fora do modo Brasil." }, 400);
        const dicas = Number(rodada.dicasUsadas || 0);
        if (!Number.isInteger(dicas) || dicas < 0 || dicas > 2) return json({ ok: false, erro: "Dicas inválidas." }, 400);
        rodada.dicasUsadas = dicas;
        if (!rodada.semPalpite) {
          const lat = Number(rodada.palpiteLat), lng = Number(rodada.palpiteLng);
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return json({ ok: false, erro: "Palpite inválido." }, 400);
          }
          rodada.palpiteLat = lat; rodada.palpiteLng = lng;
        }
        pontos += pontosDaRodada(modo, estadio, rodada);
      }

      const data = modo === "diario" ? hojeSaoPaulo() : "";
      try {
        await env.DB.prepare(
          `INSERT INTO ranking (modo, data, apelido, apelido_norm, pontos, jogador_token)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).bind(modo, data, apelido, apelido.toLowerCase(), pontos, token).run();
      } catch (e) {
        if (modo === "diario" && String(e).includes("UNIQUE")) {
          return json({ ok: false, erro: "Tu já entrou no ranking do desafio de hoje. Amanhã tem outro!" }, 409);
        }
        throw e;
      }

      return json({
        ok: true, modo, data, pontos,
        posicao: await posicaoDe(env.DB, modo, data, pontos),
        ranking: await listar(env.DB, modo, data),
      });
    } catch (e) {
      return json({ ok: false, erro: "O ranking tropeçou aqui. Tenta de novo já já." }, 500);
    }
  },
};
