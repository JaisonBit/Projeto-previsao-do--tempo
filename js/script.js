const URL_GEOCODING = "https://geocoding-api.open-meteo.com/v1/search";
const URL_PREVISAO = "https://api.open-meteo.com/v1/forecast";

const formulario = document.getElementById("search-form");
const inputCidade = document.getElementById("city-input");
const mensagemStatus = document.getElementById("status-message");
const cardClima = document.getElementById("weather-card");
const nomeCidadeEl = document.getElementById("city-name");
const iconeClimaEl = document.getElementById("weather-icon");
const temperaturaEl = document.getElementById("temperature");
const descricaoClimaEl = document.getElementById("weather-description");

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();

  const cidade = inputCidade.value.trim();
  if (cidade === "") return;

  await buscarClima(cidade);
});

async function buscarClima(cidade) {
  esconderResultado();
  mostrarStatus("Buscando " + cidade + "...", false);

  try {
    const coordenadas = await buscarCoordenadas(cidade);

    if (!coordenadas) {
      mostrarStatus(
        "Não encontramos essa cidade. Tente digitar de outra forma.",
        true,
      );
      return;
    }

    const clima = await buscarClimaAtual(
      coordenadas.latitude,
      coordenadas.longitude,
    );

    exibirResultado(coordenadas, clima);
    mostrarStatus("", false);
  } catch (erro) {
    console.error(erro);
    mostrarStatus(
      "Não foi possível buscar o clima agora. Tente novamente em alguns instantes.",
      true,
    );
  }
}

async function buscarCoordenadas(cidade) {
  const parametros = new URLSearchParams({
    name: cidade,
    count: 1,
    language: "pt",
    format: "json",
  });

  const resposta = await fetch(URL_GEOCODING + "?" + parametros.toString());

  if (!resposta.ok) {
    throw new Error("Falha ao consultar a API de geocodificação.");
  }

  const dados = await resposta.json();

  if (!dados.results || dados.results.length === 0) {
    return null;
  }

  const resultado = dados.results[0];
  return {
    nome: resultado.name,
    pais: resultado.country,
    latitude: resultado.latitude,
    longitude: resultado.longitude,
  };
}

async function buscarClimaAtual(latitude, longitude) {
  const parametros = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    current_weather: true,
  });

  const resposta = await fetch(URL_PREVISAO + "?" + parametros.toString());

  if (!resposta.ok) {
    throw new Error("Falha ao consultar a API de previsão do tempo.");
  }

  const dados = await resposta.json();
  return dados.current_weather;
}

function exibirResultado(coordenadas, clima) {
  nomeCidadeEl.textContent = coordenadas.nome + ", " + coordenadas.pais;
  temperaturaEl.textContent = Math.round(clima.temperature) + "°C";

  const condicao = traduzirCodigoClima(clima.weathercode);
  iconeClimaEl.textContent = condicao.icone;
  descricaoClimaEl.textContent = condicao.descricao;

  cardClima.classList.remove("hidden");
}

function esconderResultado() {
  cardClima.classList.add("hidden");
}

function mostrarStatus(mensagem, ehErro) {
  mensagemStatus.textContent = mensagem;
  mensagemStatus.classList.toggle("error", ehErro);
}

function traduzirCodigoClima(codigo) {
  const tabela = {
    0: { icone: "☀️", descricao: "Céu limpo" },
    1: { icone: "🌤️", descricao: "Predominantemente limpo" },
    2: { icone: "⛅", descricao: "Parcialmente nublado" },
    3: { icone: "☁️", descricao: "Nublado" },
    45: { icone: "🌫️", descricao: "Neblina" },
    48: { icone: "🌫️", descricao: "Neblina com geada" },
    51: { icone: "🌦️", descricao: "Chuvisco leve" },
    53: { icone: "🌦️", descricao: "Chuvisco moderado" },
    55: { icone: "🌦️", descricao: "Chuvisco intenso" },
    61: { icone: "🌧️", descricao: "Chuva leve" },
    63: { icone: "🌧️", descricao: "Chuva moderada" },
    65: { icone: "🌧️", descricao: "Chuva forte" },
    71: { icone: "❄️", descricao: "Neve leve" },
    73: { icone: "❄️", descricao: "Neve moderada" },
    75: { icone: "❄️", descricao: "Neve forte" },
    80: { icone: "🌧️", descricao: "Pancadas de chuva leves" },
    81: { icone: "🌧️", descricao: "Pancadas de chuva moderadas" },
    82: { icone: "🌧️", descricao: "Pancadas de chuva fortes" },
    95: { icone: "⛈️", descricao: "Tempestade" },
    96: { icone: "⛈️", descricao: "Tempestade com granizo" },
    99: { icone: "⛈️", descricao: "Tempestade forte com granizo" },
  };

  return (
    tabela[codigo] || { icone: "🌡️", descricao: "Condição não identificada" }
  );
}
