
"use strict";

// =====================================
// CONFIGURAÇÕES
// =====================================

const NOMES_DELE = [
    "Marco",
    "Marco Antonio",
    "Branquinho"
];

const NOMES_DELA = [
    "Alicia",
    "Alicia Emanuelly",
    "Neguinha"
];
const DATA_INICIAL = "2026-09-07";
const CHAVE_DADOS = "nossoAmorAliciaMarco";

const $ = (id) => document.getElementById(id);

const campos = [
    "nome-dele",
    "nome-dela",
    "data-relacionamento",
    "nascimento-marco",
    "nascimento-alicia"
];

// =====================================
// SALVAR E RESTAURAR DADOS
// =====================================

function carregarDados() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_DADOS)) || {};
    } catch {
        return {};
    }
}

function salvarDados() {
    const dados = {};

    campos.forEach((id) => {
        const elemento = $(id);
        if (elemento) dados[id] = elemento.value;
    });

    try {
        localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
    } catch {
        // O aplicativo continua funcionando sem armazenamento.
    }
}

function restaurarDados() {
    const dados = carregarDados();

    // Os nomes começam vazios.
    $("nome-dele").value = "";
    $("nome-dela").value = "";

    // Restaurar as datas salvas.
    [
        "data-relacionamento",
        "nascimento-marco",
        "nascimento-alicia"
    ].forEach((id) => {
        if (typeof dados[id] === "string") {
            $(id).value = dados[id];
        }
    });

 $("data-relacionamento").value = DATA_INICIAL;
}

campos.forEach((id) => {
    $(id).addEventListener("change", salvarDados);
});

// =====================================
// NAVEGAÇÃO ENTRE AS TELAS
// =====================================

function abrirTela(nome) {
    const tela = $(nome);
    if (!tela) return;

    document.querySelectorAll(".tela").forEach((elemento) => {
        elemento.classList.remove("ativa");
    });

    tela.classList.add("ativa");

    if (nome === "tempo") {
    calcularTempo();
}


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

document.querySelectorAll("[data-ir]").forEach((botao) => {
    botao.addEventListener("click", () => {
        abrirTela(botao.dataset.ir);
    });
});

// =====================================
// CONFIRMAR OS NOMES
// =====================================


function normalizarNome(nome) {
    return nome
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
}

$("form-nomes").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const nomeDele = normalizarNome($("nome-dele").value);
    const nomeDela = normalizarNome($("nome-dela").value);
    const aviso = $("aviso-nomes");

    const deleCorreto = NOMES_DELE.some(
        nome => normalizarNome(nome) === nomeDele
    );

    const delaCorreto = NOMES_DELA.some(
        nome => normalizarNome(nome) === nomeDela
    );

    if (deleCorreto && delaCorreto) {
        salvarDados();

        aviso.textContent = "Nomes confirmados! Nosso amor é lindo. ♥";

        setTimeout(() => {
            abrirTela("menu-principal");
            aviso.textContent = "";
        }, 700);
    } else {
        aviso.textContent = "Nome errado. Tente novamente.";
    }
});


// =====================================
// FUNÇÕES PARA TRABALHAR COM DATAS
// =====================================

function lerData(valor) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        return null;
    }

    const [ano, mes, dia] = valor.split("-").map(Number);
    const data = new Date(ano, mes - 1, dia, 12);

    if (
        data.getFullYear() !== ano ||
        data.getMonth() !== mes - 1 ||
        data.getDate() !== dia
    ) {
        return null;
    }

    return data;
}

function hojeLocal() {
    const hoje = new Date();

    return new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        hoje.getDate(),
        12
    );
}

function adicionarMeses(data, quantidade) {
    const ano = data.getFullYear();
    const mes = data.getMonth();
    const dia = data.getDate();

    const destino = new Date(ano, mes + quantidade, 1, 12);

    const ultimoDia = new Date(
        destino.getFullYear(),
        destino.getMonth() + 1,
        0,
        12
    ).getDate();

    destino.setDate(Math.min(dia, ultimoDia));

    return destino;
}

function diasEntre(inicio, fim) {
    const utcInicio = Date.UTC(
        inicio.getFullYear(),
        inicio.getMonth(),
        inicio.getDate()
    );

    const utcFim = Date.UTC(
        fim.getFullYear(),
        fim.getMonth(),
        fim.getDate()
    );

    return Math.round((utcFim - utcInicio) / 86400000);
}

function diferencaDatas(inicio, fim) {
    let anos = fim.getFullYear() - inicio.getFullYear();

    if (adicionarMeses(inicio, anos * 12) > fim) {
        anos--;
    }

    let base = adicionarMeses(inicio, anos * 12);
    let meses = 0;

    while (
        meses < 11 &&
        adicionarMeses(base, meses + 1) <= fim
    ) {
        meses++;
    }

    base = adicionarMeses(base, meses);

    return {
        anos,
        meses,
        dias: diasEntre(base, fim),
        totalDias: diasEntre(inicio, fim)
    };
}

function textoDiferenca(diferenca) {
    return (
        `${diferenca.anos} ${diferenca.anos === 1 ? "ano" : "anos"}, ` +
        `${diferenca.meses} ${diferenca.meses === 1 ? "mês" : "meses"} e ` +
        `${diferenca.dias} ${diferenca.dias === 1 ? "dia" : "dias"}`
    );
}

// =====================================
// CALCULAR TEMPO JUNTOS
// =====================================

function calcularTempo() {
    const inicio = lerData(DATA_INICIAL);
    const hoje = hojeLocal();
    const resultado = $("resultado-tempo");

    if (!inicio || inicio > hoje) {
        resultado.textContent = "Confira a data inicial.";
        return;
    }

    const diferenca = diferencaDatas(inicio, hoje);

    resultado.innerHTML = `
        <span class="resultado-coracao">♥</span>

        <p>Desde o dia em que nos conhecemos, já se passaram:</p>

        <strong>${textoDiferenca(diferenca)}</strong>

        <p>São <strong>${diferenca.totalDias}</strong>
        dias da nossa história!</p>

        <p>E eu escolheria você em cada um deles. ♥</p>
    `;
}

// =====================================
// COMPARAR OS ANIVERSÁRIOS
// =====================================

$("calcular-idades").addEventListener("click", () => {
    const nascimentoMarco = lerData($("nascimento-marco").value);
    const nascimentoAlicia = lerData($("nascimento-alicia").value);
    const resultado = $("resultado-idades");
    const hoje = hojeLocal();

    if (!nascimentoMarco || !nascimentoAlicia) {
        resultado.textContent = "Preencha as duas datas de nascimento.";
        return;
    }

    if (nascimentoMarco > hoje || nascimentoAlicia > hoje) {
        resultado.textContent = "Confira as datas de nascimento.";
        return;
    }

    salvarDados();

    if (nascimentoMarco.getTime() === nascimentoAlicia.getTime()) {
        resultado.innerHTML = `
            <span class="resultado-coracao">♥</span>
            <p><strong>Vocês nasceram no mesmo dia!</strong></p>
            <p>Que coincidência linda! ♥</p>
            <div class="mensagem-romantica">
                <p>Talvez o destino já estivesse preparando
                uma coincidência especial para vocês.</p>
                <p>Quero comemorar muitos aniversários ao seu lado
                e criar lembranças lindas com você, meu amor.</p>
                <p><strong>Você é um dos meus presentes favoritos da vida. ♥</strong></p>
            </div>
        `;
        return;
    }

    const marcoMaisVelho = nascimentoMarco < nascimentoAlicia;

    const maisAntiga = marcoMaisVelho
        ? nascimentoMarco
        : nascimentoAlicia;

    const maisRecente = marcoMaisVelho
        ? nascimentoAlicia
        : nascimentoMarco;

    const diferenca = diferencaDatas(maisAntiga, maisRecente);

    const frase = marcoMaisVelho
        ? "O Marco é mais velho que você!"
        : "Você é mais velha que o Marco!";

    resultado.innerHTML = `
        <span class="resultado-coracao">♥</span>

        <p><strong>${frase}</strong></p>

        <p>A diferença entre os nascimentos é:</p>

        <strong>${textoDiferenca(diferenca)}</strong>

        <div class="mensagem-romantica">
            <p>
                Meu amor, posso até ter chegado ao mundo
                um pouquinho antes de você, mas foi você
                quem trouxe ainda mais felicidade para a minha vida.
            </p>

            <p>
                Não importa a diferença de idade,
                quero comemorar muitos aniversários ao seu lado,
                criar lembranças lindas e continuar escolhendo
                você todos os dias.
            </p>

            <p>
                <strong>Você é um dos meus presentes favoritos da vida. ♥</strong>
            </p>
        </div>
    `;
});

// =====================================
// CORAÇÕES ANIMADOS
// =====================================

const areaCoracoes = $("coracoes");

function criarCoracao() {
    if (!areaCoracoes) return;

    const coracao = document.createElement("span");

    coracao.className = "coracao-flutuante";
    coracao.textContent = Math.random() > 0.5 ? "♥" : "♡";
    coracao.style.left = `${Math.random() * 100}%`;
    coracao.style.fontSize = `${12 + Math.random() * 22}px`;
    coracao.style.animationDuration = `${7 + Math.random() * 9}s`;

    areaCoracoes.appendChild(coracao);

    coracao.addEventListener("animationend", () => {
        coracao.remove();
    });
}

setInterval(criarCoracao, 900);

// =====================================
// GALERIA DE FOTOS
// =====================================

const selecionarFotos = $("selecionar-fotos");
const galeriaFotos = $("galeria-fotos");


if (galeriaFotos) {
    for (let i = 1; i <= 36; i++) {
        const card = document.createElement("div");
        card.className = "foto-card";

        const imagem = document.createElement("img");
        imagem.className = "foto-casal";
        imagem.src = `./fotos/foto${i}.jpeg`;
        imagem.alt = `Nossa memória ${i}`;
        imagem.loading = "lazy";

        card.appendChild(imagem);
        galeriaFotos.appendChild(card);
    }
}


if (selecionarFotos && galeriaFotos) {
    selecionarFotos.addEventListener("change", () => {
        const arquivos = Array.from(selecionarFotos.files);
        const mensagem = galeriaFotos.querySelector(".mensagem-fotos");

        if (mensagem) {
            mensagem.remove();
        }

        arquivos.forEach((arquivo) => {
            if (!arquivo.type.startsWith("image/")) return;

            const card = document.createElement("div");
            card.className = "foto-card";

            const imagem = document.createElement("img");
            imagem.className = "foto-casal";
            imagem.alt = "Foto de Marco e Alicia";
            imagem.src = URL.createObjectURL(arquivo);

            const remover = document.createElement("button");
            remover.className = "remover-foto";
            remover.type = "button";
            remover.textContent = "✕";
            remover.setAttribute("aria-label", "Remover foto");

            remover.addEventListener("click", () => {
                URL.revokeObjectURL(imagem.src);
                card.remove();

                if (galeriaFotos.querySelectorAll(".foto-card").length === 0) {
                    const texto = document.createElement("p");
                    texto.className = "mensagem-fotos";
                    texto.textContent = "Nossas memórias aparecerão aqui. ♥";
                    galeriaFotos.appendChild(texto);
                }
            });

            card.appendChild(imagem);
            card.appendChild(remover);
            galeriaFotos.appendChild(card);
        });

        selecionarFotos.value = "";
    });
}

// =====================================
// INICIALIZAÇÃO
// =====================================

restaurarDados();


const playersDeMusica = document.querySelectorAll("#musicas audio");

playersDeMusica.forEach((playerAtual) => {
    playerAtual.addEventListener("play", () => {
        playersDeMusica.forEach((outroPlayer) => {
            if (outroPlayer !== playerAtual) {
                outroPlayer.pause();
                outroPlayer.currentTime = 0;
            }
        });
    });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch((erro) => {
        console.error(
          "Não foi possível ativar o modo offline:",
          erro
        );
      });
  });
}