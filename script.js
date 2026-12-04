"use strict";

// DATA E HORÁRIO DE LIBERAÇÃO DO APLICATIVO
const DATA_LIBERACAO = new Date(0);
const DATA_LIBERACAO_SURPRESA = null;

// ACESSO SECRETO DO ADMINISTRADOR
const SENHA_SECRETA = "Aliciaesm2";
const CHAVE_ACESSO_SECRETO = "nosso-amor-acesso-secreto";

// =====================================
// CONFIGURAÇÕES
// =====================================

const NOMES_DELE = [
    "Marco",
    "Marco Antonio",
    "Branquinho",
    "Marco Antonio Inacio",
    "Marco Antonio Inacio de Lima"
];

const NOMES_DELA = [
    "Alicia",
    "Alicia Emanuelly",
    "Neguinha",
    "Alicia Emanuelly Soares",
    "Alicia Emanuelly Soares de Morais"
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
 $("nascimento-alicia").value = "2013-04-18";
$("nascimento-marco").value = "";
}

campos.forEach((id) => {
    $(id).addEventListener("change", salvarDados);
});

// =====================================
// NAVEGAÇÃO ENTRE AS TELAS
// =====================================

function abrirTela(nome) {

        if (
        nome === "surpresa" &&
        (
            DATA_LIBERACAO_SURPRESA === null ||
            Date.now() < new Date(
                DATA_LIBERACAO_SURPRESA
            ).getTime()
        )
    ) {
        nome = "surpresa-bloqueada";
    }
        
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

        <p>Desde o dia em que começamos a conversar, já se passaram:</p>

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


// =====================================
// CARTINHAS PERMANENTEMENTE ABERTAS
// =====================================

document.querySelectorAll("#cartinhas .cartinha")
    .forEach((carta, indice) => {

        const chave = `nosso-amor-cartinha-${indice + 1}`;
        const resumo = carta.querySelector("summary");

        let aberta = false;

        try {
            aberta = localStorage.getItem(chave) === "true";
        } catch {}

        function abrirCarta() {
            aberta = true;
            carta.open = true;
            carta.classList.add("carta-aberta");

            try {
                localStorage.setItem(chave, "true");
            } catch {}
        }

        if (aberta) {
            abrirCarta();
        }

        resumo.addEventListener("click", (evento) => {
            evento.preventDefault();

            if (!aberta) {
                abrirCarta();
            }
        });

        carta.addEventListener("toggle", () => {
            if (aberta && !carta.open) {
                carta.open = true;
            }
        });
    });



// =====================================
// 100 MOTIVOS PELOS QUAIS EU TE AMO
// =====================================

const motivosAmor = [
    // 1 a 10
    "Porque seu sorriso melhora qualquer dia meu.",
    "Porque amo seu jeitinho de ser.",
    "Porque seu olhar me encanta.",
    "Porque sua voz me traz paz.",
    "Porque amo ouvir sua risada.",
    "Porque você torna meus dias mais especiais.",
    "Porque amo nossas conversas.",
    "Porque você me faz sorrir sem perceber.",
    "Porque amo suas brincadeiras.",
    "Porque você conquistou meu coração.",

    // 11 a 20
    "Porque amo receber suas mensagens.",
    "Porque sinto saudade de você mesmo depois de conversar.",
    "Porque amo cada pequeno detalhe seu.",
    "Porque você me inspira a ser melhor.",
    "Porque quero cuidar do seu coração.",
    "Porque amo quando você demonstra carinho.",
    "Porque você faz parte dos meus melhores pensamentos.",
    "Porque amo seus apelidos carinhosos.",
    "Porque até os momentos simples são especiais com você.",
    "Porque pensar em você me faz sorrir.",

    // 21 a 30
    "Porque quero estar presente nas suas conquistas.",
    "Porque quero te apoiar nos dias difíceis.",
    "Porque amo compartilhar meus dias com você.",
    "Porque quero conhecer cada vez mais sobre você.",
    "Porque sua felicidade é importante para mim.",
    "Porque amo nossas piadinhas.",
    "Porque quero colecionar memórias ao seu lado.",
    "Porque você deixa minha vida mais colorida.",
    "Porque amo quando você conta sobre seu dia.",
    "Porque quero ser alguém em quem você possa confiar.",

    // 31 a 40
    "Porque agradeço a Deus por ter conhecido você.",
    "Porque quero orar por você.",
    "Porque quero crescer na fé ao seu lado.",
    "Porque desejo que Deus abençoe nossa história.",
    "Porque quero viver um amor cheio de respeito.",
    "Porque quero aprender a amar você cada vez melhor.",
    "Porque quero que Deus seja a base do nosso relacionamento.",
    "Porque quero compartilhar momentos de gratidão com você.",
    "Porque acredito na beleza de construirmos algo juntos.",
    "Porque quero que nosso amor seja paciente e verdadeiro.",

    // 41 a 50
    "Porque amo imaginar nosso futuro.",
    "Porque quero viajar com você.",
    "Porque quero assistir ao pôr do sol ao seu lado.",
    "Porque quero tirar muitas fotos com você.",
    "Porque quero comemorar seus aniversários.",
    "Porque quero conhecer lugares novos com você.",
    "Porque quero assistir filmes juntinho de você.",
    "Porque quero dividir momentos de alegria com você.",
    "Porque quero realizar nossos sonhos.",
    "Porque quero viver muitos capítulos da nossa história.",

    // 51 a 60
    "Porque amo sua personalidade.",
    "Porque admiro sua força.",
    "Porque amo sua espontaneidade.",
    "Porque admiro sua maneira de pensar.",
    "Porque gosto de descobrir seus gostos.",
    "Porque amo sua beleza, por dentro e por fora.",
    "Porque admiro suas qualidades.",
    "Porque você não precisa ser perfeita para ser especial.",
    "Porque amo sua autenticidade.",
    "Porque você é única do seu próprio jeitinho.",

    // 61 a 70
    "Porque quero te lembrar do quanto você é especial.",
    "Porque quero te fazer sorrir nos dias cinzentos.",
    "Porque quero ouvir seus sonhos.",
    "Porque quero respeitar seus sentimentos.",
    "Porque quero celebrar cada pequena vitória sua.",
    "Porque quero te oferecer carinho e compreensão.",
    "Porque quero aprender com nossas diferenças.",
    "Porque quero construir uma relação de confiança.",
    "Porque quero que você se sinta à vontade sendo você mesma.",
    "Porque quero que nosso amor seja leve e sincero.",

    // 71 a 80
    "Porque amo lembrar do dia em que nos conhecemos.",
    "Porque nossas músicas me fazem pensar em você.",
    "Porque nossas fotos guardam momentos especiais.",
    "Porque adoro escrever mensagens para você.",
    "Porque amo preparar surpresas para você.",
    "Porque gosto de imaginar seu sorriso ao abrir uma cartinha.",
    "Porque cada lembrança nossa tem um significado especial.",
    "Porque você me inspira a criar coisas bonitas.",
    "Porque fiz este aplicativo pensando em você.",
    "Porque quero guardar nossa história com carinho.",

    // 81 a 90
    "Porque amo desejar bom dia para você.",
    "Porque amo desejar boa noite para minha princesa.",
    "Porque gosto de saber como você está.",
    "Porque adoro nossas conversas inesperadas.",
    "Porque amo quando encontramos motivos para rir.",
    "Porque quero compartilhar minhas músicas favoritas com você.",
    "Porque gosto de descobrir coisas que temos em comum.",
    "Porque quero continuar conhecendo seu coração.",
    "Porque amo a alegria de conversar com você.",
    "Porque você faz os pequenos momentos terem significado.",

    // 91 a 100
    "Porque quero escrever uma história bonita com você.",
    "Porque quero que nosso amor cresça com o tempo.",
    "Porque quero construir lembranças que nos façam sorrir.",
    "Porque quero respeitar seus sonhos e suas escolhas.",
    "Porque meu carinho por você vai além das palavras.",
    "Porque cem motivos ainda são poucos para explicar meu amor.",
    "Porque conhecer você foi um presente na minha vida.",
    "Porque quero continuar escolhendo você todos os dias.",
    "Porque você é minha querida Alicia.",
    "Porque, entre tantas pessoas neste mundo, meu coração escolheu você. Eu te amo! ♥"
];

const chaveMotivos = "nosso-amor-100-motivos";

let motivosDescobertos = [];

try {
    const salvos = JSON.parse(
        localStorage.getItem(chaveMotivos) || "[]"
    );

    if (Array.isArray(salvos)) {
        motivosDescobertos = [...new Set(
            salvos.filter(indice =>
                Number.isInteger(indice) &&
                indice >= 0 &&
                indice < motivosAmor.length
            )
        )];
    }
} catch {
    motivosDescobertos = [];
}

const botaoMotivo = $("sortear-motivo");

function atualizarMotivos(animar = false) {
    const quantidade = motivosDescobertos.length;
    const total = motivosAmor.length;

    $("contador-motivos").textContent =
        `${quantidade}/${total}`;

    $("preenchimento-motivos").style.width =
        `${quantidade / total * 100}%`;

    if (quantidade > 0) {
        const ultimo =
            motivosDescobertos[quantidade - 1];

        $("numero-motivo").textContent =
            `MOTIVO Nº ${ultimo + 1}`;

        $("texto-motivo").textContent =
            motivosAmor[ultimo];
    }

    const historico = $("historico-motivos");
    historico.innerHTML = "";

    [...motivosDescobertos].reverse().forEach(indice => {
        const card = document.createElement("div");
        card.className = "motivo-descoberto";

        const numero = document.createElement("strong");
        numero.textContent = `MOTIVO Nº ${indice + 1}`;

        const texto = document.createElement("div");
        texto.textContent = motivosAmor[indice];

        card.appendChild(numero);
        card.appendChild(texto);
        historico.appendChild(card);
    });

    const terminou = quantidade === total;

    $("final-motivos").hidden = !terminou;
    botaoMotivo.disabled = terminou;

    botaoMotivo.textContent = terminou
        ? "TODOS OS MOTIVOS REVELADOS ♥"
        : "♥ DESCOBRIR UM MOTIVO";

    if (animar) {
        const painel = document.querySelector(".painel-motivo");

        if (painel) {
            painel.classList.remove("revelando");
            void painel.offsetWidth;
            painel.classList.add("revelando");
        }
    }
}

if (botaoMotivo) {
    botaoMotivo.addEventListener("click", () => {
        const restantes = motivosAmor
            .map((_, indice) => indice)
            .filter(indice =>
                !motivosDescobertos.includes(indice)
            );

        if (restantes.length === 0) return;

        const sorteado = restantes[
            Math.floor(Math.random() * restantes.length)
        ];

        motivosDescobertos.push(sorteado);

        try {
            localStorage.setItem(
                chaveMotivos,
                JSON.stringify(motivosDescobertos)
            );
        } catch {}

        atualizarMotivos(true);
    });

    atualizarMotivos();
}



// =====================================
// NOSSOS SONHOS
// =====================================


const nossosSonhos = [
    "Ter o pedido de namoro perfeito",
    "Viajar juntos para lugares históricos",
    "Brincar na chuva juntinhos",
    "Nós dois conquistarmos uma boa condição financeira",
    "Comprar a casa dos nossos sonhos",
    "Ter a nossa casa própria",
    "Construir uma vida estável, sem passar dificuldades",
    "Comprar um carro para cada um",
    "Realizar o casamento dos nossos sonhos",
    "Ter nossos filhos e construir nossa família"
];

const chaveSonhos = "nosso-amor-sonhos";

let sonhosRealizados = [];

try {
    const salvos = JSON.parse(
        localStorage.getItem(chaveSonhos) || "[]"
    );

    if (Array.isArray(salvos)) {
        sonhosRealizados = [...new Set(
            salvos.filter(indice =>
                Number.isInteger(indice) &&
                indice >= 0 &&
                indice < nossosSonhos.length
            )
        )];
    }
} catch {
    sonhosRealizados = [];
}

function atualizarProgressoSonhos() {
    const quantidade = sonhosRealizados.length;
    const total = nossosSonhos.length;

    $("contador-sonhos").textContent =
        `${quantidade} de ${total}`;

    $("preenchimento-sonhos").style.width =
        `${quantidade / total * 100}%`;

    $("final-sonhos").hidden =
        quantidade !== total;
}

function criarListaSonhos() {
    const lista = $("lista-sonhos");

    if (!lista) return;

    lista.innerHTML = "";

    nossosSonhos.forEach((sonho, indice) => {

        const card = document.createElement("label");
        card.className = "sonho-card";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";

        checkbox.checked =
            sonhosRealizados.includes(indice);

        const texto = document.createElement("div");
        texto.className = "sonho-texto";

        const nome = document.createElement("span");
        nome.className = "sonho-nome";
        nome.textContent = sonho;

        const status = document.createElement("span");
        status.className = "sonho-status";
        status.textContent = "Sonho realizado ♥";

        texto.appendChild(nome);
        texto.appendChild(status);

        card.appendChild(checkbox);
        card.appendChild(texto);

        card.classList.toggle(
            "realizado",
            checkbox.checked
        );

        checkbox.addEventListener("change", () => {

            if (checkbox.checked) {
                if (!sonhosRealizados.includes(indice)) {
                    sonhosRealizados.push(indice);
                }
            } else {
                sonhosRealizados =
                    sonhosRealizados.filter(
                        item => item !== indice
                    );
            }

            card.classList.toggle(
                "realizado",
                checkbox.checked
            );

            try {
                localStorage.setItem(
                    chaveSonhos,
                    JSON.stringify(sonhosRealizados)
                );
            } catch {}

            atualizarProgressoSonhos();
        });

        lista.appendChild(card);
    });

    atualizarProgressoSonhos();
}

criarListaSonhos();



// =====================================
// CUPONS DO AMOR
// =====================================

const cuponsAmor = [
    // 15 CUPONS ROMÂNTICOS

    { id: 1, tipo: "romanticos", icone: "🫂",
      titulo: "Vale um abraço demorado",
      descricao: "Um abraço apertado, sem pressa para acabar." },

    { id: 2, tipo: "romanticos", icone: "💋",
      titulo: "Vale muitos beijinhos",
      descricao: "Uma dose extra de carinho e beijinhos." },

    { id: 3, tipo: "romanticos", icone: "🌹",
      titulo: "Vale um encontro romântico",
      descricao: "Um encontro especial planejado por mim." },

    { id: 4, tipo: "romanticos", icone: "🍿",
      titulo: "Vale uma sessão de cinema",
      descricao: "Você escolhe o filme e eu preparo tudo." },

    { id: 5, tipo: "romanticos", icone: "💌",
      titulo: "Vale uma declaração surpresa",
      descricao: "Uma declaração escrita especialmente para você." },

    { id: 6, tipo: "romanticos", icone: "👑",
      titulo: "Vale um dia de princesa",
      descricao: "Um dia cheio de carinho, atenção e mimos." },

    { id: 7, tipo: "romanticos", icone: "💆",
      titulo: "Vale uma massagem",
      descricao: "Um momento para relaxar e receber carinho." },

    { id: 8, tipo: "romanticos", icone: "🍫",
      titulo: "Vale seu doce favorito",
      descricao: "Um docinho para a pessoa mais doce da minha vida." },

    { id: 9, tipo: "romanticos", icone: "🌅",
      titulo: "Vale assistir ao pôr do sol",
      descricao: "Um momento lindo, só nós dois." },

    { id: 10, tipo: "romanticos", icone: "📸",
      titulo: "Vale uma sessão de fotos",
      descricao: "Vamos guardar mais lembranças juntinhos." },

    { id: 11, tipo: "romanticos", icone: "🧺",
      titulo: "Vale um piquenique",
      descricao: "Comidinhas gostosas e muito amor." },

    { id: 12, tipo: "romanticos", icone: "🙏",
      titulo: "Vale um momento de oração",
      descricao: "Um momento para agradecer a Deus pelo nosso amor." },

    { id: 13, tipo: "romanticos", icone: "🎵",
      titulo: "Vale uma música dedicada",
      descricao: "Uma música escolhida especialmente para você." },

    { id: 14, tipo: "romanticos", icone: "🥰",
      titulo: "Vale uma tarde de chamego",
      descricao: "Uma tarde juntinhos, cheia de carinho." },

    { id: 15, tipo: "romanticos", icone: "🌧️",
      titulo: "Vale brincar na chuva",
      descricao: "Vamos realizar um dos nossos sonhos juntinhos." },

    // 5 CUPONS DIVERTIDOS

    { id: 16, tipo: "divertidos", icone: "😂",
      titulo: "Vale uma piada ruim",
      descricao: "Vou tentar fazer você rir, mesmo passando vergonha." },

    { id: 17, tipo: "divertidos", icone: "🍕",
      titulo: "Vale escolher nossa comida",
      descricao: "Hoje o cardápio é decidido pela princesa." },

    { id: 18, tipo: "divertidos", icone: "🎮",
      titulo: "Vale escolher uma brincadeira",
      descricao: "Você escolhe e eu participo." },

    { id: 19, tipo: "divertidos", icone: "🤳",
      titulo: "Vale uma foto engraçada minha",
      descricao: "Uma foto exclusiva do seu namorado passando vergonha." },

    { id: 20, tipo: "divertidos", icone: "🎤",
      titulo: "Vale uma serenata desafinada",
      descricao: "Vou cantar para você, mesmo sem saber cantar." },

    // 3 CUPONS SECRETOS

    { id: 21, tipo: "secretos", icone: "🎁",
      titulo: "Vale um presente surpresa",
      descricao: "Um presentinho escolhido com muito amor.",
      requisito: 5 },

    { id: 22, tipo: "secretos", icone: "💝",
      titulo: "Vale um dia inesquecível",
      descricao: "Um dia especial preparado todinho para você.",
      requisito: 10 },

    { id: 23, tipo: "secretos", icone: "💖",
      titulo: "Vale uma surpresa misteriosa",
      descricao: "Uma surpresa que ficará guardada na nossa história.",
      requisito: 20 }
];

const chaveCupons = "nosso-amor-cupons";

let cuponsUsados = {};

try {
    const dados = JSON.parse(
        localStorage.getItem(chaveCupons) || "{}"
    );

    if (dados && typeof dados === "object"
        && !Array.isArray(dados)) {
        cuponsUsados = dados;
    }
} catch {
    cuponsUsados = {};
}

let cupomSelecionado = null;

const modalCupom = $("modal-cupom");

function totalCuponsUsados() {
    return cuponsAmor.filter(
        cupom => Boolean(cuponsUsados[cupom.id])
    ).length;
}

function cupomBloqueado(cupom) {
    return !cuponsUsados[cupom.id] &&
        Boolean(cupom.requisito) &&
        totalCuponsUsados() < cupom.requisito;
}

function formatarDataCupom(data) {
    return new Date(data).toLocaleString("pt-BR");
}

function criarCardCupom(cupom) {
    const card = document.createElement("div");
    card.className = "cupom-card";

    if (cupomBloqueado(cupom)) {
        card.classList.add("bloqueado");

        card.innerHTML = `
            <div class="cupom-icone">🔒</div>
            <h4>Cupom misterioso</h4>
            <p>
                Resgate ${cupom.requisito} cupons
                para desbloquear esta surpresa.
            </p>
            <p>
                ${totalCuponsUsados()}/${cupom.requisito}
            </p>
        `;

        return card;
    }

    card.innerHTML = `
        <div class="cupom-topo">
            <div class="cupom-icone">
                ${cupom.icone}
            </div>

            <div class="cupom-info">
                <h4>${cupom.titulo}</h4>
                <p>${cupom.descricao}</p>
            </div>
        </div>

        <div class="cupom-divisoria"></div>
    `;

    if (cuponsUsados[cupom.id]) {
        card.classList.add("resgatado");

        const status = document.createElement("div");
        status.className = "cupom-status";
        status.textContent = "✓ CUPOM RESGATADO";

        const data = document.createElement("div");
        data.className = "cupom-data";
        data.textContent = formatarDataCupom(
            cuponsUsados[cupom.id]
        );

        card.appendChild(status);
        card.appendChild(data);

        const whatsapp = document.createElement("a");
        whatsapp.className = "cupom-whatsapp";
        whatsapp.textContent = "AVISAR MEU AMOR PELO WHATSAPP";

        const mensagem =
            `Amor, acabei de resgatar meu cupom: ` +
            `${cupom.titulo}! ♥`;

       whatsapp.href =
    "https://wa.me/5531983078828?text=" +
    encodeURIComponent(mensagem);

        whatsapp.target = "_blank";
        whatsapp.rel = "noopener noreferrer";

        card.appendChild(whatsapp);

    } else {
        const botao = document.createElement("button");
        botao.className = "cupom-resgatar";
        botao.textContent = "♥ RESGATAR CUPOM";

        botao.addEventListener("click", () => {
            abrirModalCupom(cupom);
        });

        card.appendChild(botao);
    }

    return card;
}

function atualizarCupons() {
    const categorias = [
        "romanticos",
        "divertidos",
        "secretos"
    ];

    categorias.forEach(tipo => {
        const lista = $("lista-cupons-" + tipo);

        lista.innerHTML = "";

        cuponsAmor
            .filter(cupom => cupom.tipo === tipo)
            .forEach(cupom => {
                lista.appendChild(
                    criarCardCupom(cupom)
                );
            });
    });

    const disponiveis = cuponsAmor.filter(cupom =>
        !cuponsUsados[cupom.id] &&
        !cupomBloqueado(cupom)
    ).length;

    $("cupons-disponiveis").textContent = disponiveis;

    $("cupons-resgatados").textContent =
        totalCuponsUsados();

    atualizarHistoricoCupons();
}

function atualizarHistoricoCupons() {
    const historico = $("historico-cupons");
    historico.innerHTML = "";

    const usados = cuponsAmor
        .filter(cupom => cuponsUsados[cupom.id])
        .sort((a, b) =>
            new Date(cuponsUsados[b.id]) -
            new Date(cuponsUsados[a.id])
        );

    if (usados.length === 0) {
        historico.textContent =
            "Nenhum cupom resgatado ainda.";
        return;
    }

    usados.forEach(cupom => {
        const item = document.createElement("div");
        item.className = "historico-cupom-item";

        const titulo = document.createElement("strong");
        titulo.textContent =
            `${cupom.icone} ${cupom.titulo}`;

        const data = document.createElement("span");
        data.textContent = formatarDataCupom(
            cuponsUsados[cupom.id]
        );

        item.appendChild(titulo);
        item.appendChild(data);
        historico.appendChild(item);
    });
}

function abrirModalCupom(cupom) {
    if (cuponsUsados[cupom.id] ||
        cupomBloqueado(cupom)) return;

    cupomSelecionado = cupom;

    $("titulo-modal-cupom").textContent =
        cupom.titulo;

    $("mensagem-modal-cupom").textContent =
        "Tem certeza que deseja resgatar este cupom, " +
        "meu amor? Ele só pode ser utilizado uma vez. ♥";

    modalCupom.showModal();
}

function celebrarCupom() {
    const area = $("celebracao-cupom");

    for (let i = 0; i < 35; i++) {
        const coracao = document.createElement("span");

        coracao.className = "coracao-celebracao";
        coracao.textContent = "♥";

        coracao.style.left =
            Math.random() * 100 + "%";

        coracao.style.fontSize =
            (15 + Math.random() * 30) + "px";

        coracao.style.animationDelay =
            Math.random() * 0.8 + "s";

        area.appendChild(coracao);

        setTimeout(() => {
            coracao.remove();
        }, 3500);
    }
}

if (modalCupom) {

    $("confirmar-cupom").addEventListener("click", () => {

        if (!cupomSelecionado) return;

        const id = cupomSelecionado.id;

        if (cuponsUsados[id] ||
            cupomBloqueado(cupomSelecionado)) return;

        cuponsUsados[id] = new Date().toISOString();

        try {
            localStorage.setItem(
                chaveCupons,
                JSON.stringify(cuponsUsados)
            );
        } catch {
            delete cuponsUsados[id];

            alert("Não foi possível salvar o cupom. Tente novamente.");
            return;
        }

        modalCupom.close();
        cupomSelecionado = null;

        atualizarCupons();
        celebrarCupom();
    });

    $("cancelar-cupom").addEventListener("click", () => {
        modalCupom.close();
        cupomSelecionado = null;
    });

    modalCupom.addEventListener("close", () => {
        cupomSelecionado = null;
    });

    atualizarCupons();
}


// =====================================
// NOSSO UNIVERSO
// =====================================

function iniciarUniverso() {

    const ceu = document.getElementById("ceu-universo");

    if (!ceu) return;

    const lembrancas = [
        {
            titulo: "O início de tudo",
            mensagem: "Entre bilhões de pessoas, Deus permitiu que nossos caminhos se encontrassem. E desde então, minha vida ficou mais bonita.",
            foto: "foto1.jpeg"
        },
        {
            titulo: "Meu sorriso favorito",
            mensagem: "Seu sorriso tem o poder de iluminar até os meus dias mais escuros.",
            foto: "foto4.jpeg"
        },
        {
            titulo: "Minha pessoa",
            mensagem: "Em qualquer lugar do mundo, meu lugar favorito sempre será ao seu lado.",
            foto: "foto7.jpeg"
        },
        {
            titulo: "Nosso futuro",
            mensagem: "Quero construir nossa família, nossa casa e realizar cada um dos nossos sonhos juntos.",
            foto: "foto10.jpeg"
        },
        {
            titulo: "Minha oração",
            mensagem: "Peço a Deus que cuide de você, proteja nosso amor e seja sempre o centro da nossa história.",
            foto: "foto13.jpeg"
        },
        {
            titulo: "Meu porto seguro",
            mensagem: "Nos seus braços encontro uma paz que nenhuma outra pessoa consegue me proporcionar.",
            foto: "foto16.jpeg"
        },
        {
            titulo: "Infinitas lembranças",
            mensagem: "Cada momento ao seu lado se transforma em uma lembrança que quero guardar para sempre.",
            foto: "foto19.jpeg"
        },
        {
            titulo: "Minha escolha",
            mensagem: "Mesmo que existissem infinitos universos, em todos eles eu escolheria você.",
            foto: "foto22.jpeg"
        },
        {
            titulo: "Nossa aventura",
            mensagem: "Quero viajar com você, conhecer lugares históricos, brincar na chuva e viver todas as nossas aventuras.",
            foto: "foto25.jpeg"
        },
        {
            titulo: "Até ficarmos velhinhos",
            mensagem: "Quero envelhecer ao seu lado, segurando sua mão e lembrando de tudo que construímos juntos.",
            foto: "foto28.jpeg"
        },
        {
            titulo: "Meu presente de Deus",
            mensagem: "Agradeço a Deus por ter colocado uma pessoa tão especial na minha vida. Você é uma das minhas maiores bênçãos.",
            foto: "foto31.jpeg"
        },
        {
            titulo: "Meu universo inteiro",
            mensagem: "Alicia, nenhuma estrela desse universo consegue brilhar mais do que você brilha no meu coração. Eu te amo infinitamente.",
            foto: "foto36.jpeg"
        }
    ];

    const posicoes = [
        [13, 23],
        [36, 12],
        [55, 25],
        [40, 40],
        [16, 48],
        [34, 62],
        [57, 54],
        [79, 39],
        [85, 65],
        [67, 81],
        [41, 84],
        [13, 78]
    ];

    const chaveUniverso = "nosso-amor-estrelas";

    let descobertas = [];

    try {
        const salvas = JSON.parse(
            localStorage.getItem(chaveUniverso) || "[]"
        );

        if (Array.isArray(salvas)) {
            descobertas = [...new Set(salvas.filter(
                numero => Number.isInteger(numero)
                    && numero >= 0
                    && numero < lembrancas.length
            ))];
        }
    } catch {
        descobertas = [];
    }

    const fundo = document.getElementById("estrelas-fundo");
    const cadentes = document.getElementById("estrelas-cadentes");
    const interativas = document.getElementById("estrelas-interativas");
    const modal = document.getElementById("modal-estrela");

    fundo.innerHTML = "";
    cadentes.innerHTML = "";
    interativas.innerHTML = "";

    // Criar estrelas pequenas no fundo

    for (let i = 0; i < 150; i++) {

        const estrela = document.createElement("span");

        estrela.className = "estrela-fundo";

        const tamanho = Math.random() * 2 + 1;

        estrela.style.width = tamanho + "px";
        estrela.style.height = tamanho + "px";
        estrela.style.left = Math.random() * 100 + "%";
        estrela.style.top = Math.random() * 100 + "%";

        estrela.style.animationDuration =
            (Math.random() * 4 + 2) + "s";

        estrela.style.animationDelay =
            Math.random() * 5 + "s";

        fundo.appendChild(estrela);
    }

    // Criar estrelas cadentes

    for (let i = 0; i < 4; i++) {

        const estrela = document.createElement("span");

        estrela.className = "estrela-cadente";

        estrela.style.left = Math.random() * 40 + "%";
        estrela.style.top = (Math.random() * 60 + 20) + "%";
        estrela.style.animationDelay = i * 3 + "s";
        estrela.style.animationDuration = (7 + i) + "s";

        cadentes.appendChild(estrela);
    }

    // Atualizar progresso

    function atualizarUniverso() {

        document.getElementById("contador-estrelas").textContent =
            descobertas.length + "/" + lembrancas.length;

        document.getElementById("progresso-estrelas").style.width =
            (descobertas.length / lembrancas.length * 100) + "%";

        document.querySelectorAll(".estrela-interativa")
            .forEach((estrela, indice) => {

                estrela.classList.toggle(
                    "descoberta",
                    descobertas.includes(indice)
                );

            });

        document.getElementById("surpresa-universo").hidden =
            descobertas.length !== lembrancas.length;
    }

    // Abrir uma lembrança

    function abrirEstrela(indice) {

        const lembranca = lembrancas[indice];

        document.getElementById("titulo-estrela").textContent =
            lembranca.titulo;

        document.getElementById("mensagem-estrela").textContent =
            lembranca.mensagem;

        const foto = document.getElementById("foto-estrela");

        foto.onload = () => {
            foto.hidden = false;
        };

        foto.onerror = () => {
            foto.hidden = true;
        };

        foto.hidden = true;
        foto.src = "./fotos/" + lembranca.foto;

        if (foto.complete && foto.naturalWidth > 0) {
            foto.hidden = false;
        }

        if (!descobertas.includes(indice)) {

            descobertas.push(indice);

            try {
                localStorage.setItem(
                    chaveUniverso,
                    JSON.stringify(descobertas)
                );
            } catch {}

        }

        atualizarUniverso();

        if (!modal.open) {
            modal.showModal();
        }
    }

    // Criar as 12 estrelas clicáveis

    lembrancas.forEach((lembranca, indice) => {

        const estrela = document.createElement("button");

        estrela.type = "button";
        estrela.className = "estrela-interativa";
        estrela.textContent = "✦";

        estrela.setAttribute(
            "aria-label",
            "Descobrir estrela " + (indice + 1)
        );

        estrela.style.left = posicoes[indice][0] + "%";
        estrela.style.top = posicoes[indice][1] + "%";
        estrela.style.animationDelay = indice * 0.2 + "s";

        estrela.addEventListener("click", () => {
            abrirEstrela(indice);
        });

        interativas.appendChild(estrela);
    });

    document.getElementById("fechar-estrela")
        .addEventListener("click", () => {
            modal.close();
        });

    atualizarUniverso();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarUniverso);
} else {
    iniciarUniverso();
}

// ===== NOSSO QUIZ DE CASAL =====

(function () {
    const perguntas = [
        {
            pergunta: "Em que dia começamos a conversar?",
            alternativas: [
                "05/09/2026",
                "07/09/2026",
                "09/09/2026",
                "07/08/2026"
            ],
            correta: 1
        },
        {
            pergunta: "Qual é a data do meu aniversário?",
            alternativas: [
                "28/08",
                "30/09",
                "31/08",
                "30/08"
            ],
            correta: 3
        },
        {
            pergunta: "Qual é o meu maior medo?",
            alternativas: [
                "Te perder",
                "Ficar sozinho no escuro",
                "Não realizar meus sonhos",
                "Altura"
            ],
            correta: 0
        },
        {
            pergunta: "Onde nos conhecemos?",
            alternativas: [
                "Na praça",
                "Pela internet",
                "Na escola",
                "Na igreja"
            ],
            correta: 2
        },
        {
            pergunta: "Quem mandou mensagem primeiro?",
            alternativas: [
                "Alicia",
                "Marco",
                "Nós dois ao mesmo tempo",
                "Nenhum dos dois"
            ],
            correta: 1
        },
        {
            pergunta: "Qual é a minha maior mania?",
            alternativas: [
                "Mexer no cabelo",
                "Dormir demais",
                "Olhar o celular toda hora",
                "Me preocupar demais"
            ],
            correta: 3
        },
        {
            pergunta: "Onde foi nosso primeiro beijo?",
            alternativas: [
                "Na garagem da sua casa",
                "Na escola",
                "Na praça",
                "Na porta da minha casa"
            ],
            correta: 0
        },
        {
            pergunta: "Qual é a nossa música mais especial?",
            alternativas: [
                "Aliança",
                "Velha Infância",
                "Te Amo Disgraça",
                "Ainda Bem"
            ],
            correta: 2
        },
        {
            pergunta: "Qual é a minha comida favorita?",
            alternativas: [
                "Lasanha com batata frita",
                "Macarrão com batata frita",
                "Hambúrguer com batata frita",
                "Arroz com strogonoff"
            ],
            correta: 1
        },
        {
            pergunta: "Quais são as minhas cores favoritas?",
            alternativas: [
                "Azul e preto",
                "Preto e branco",
                "Vermelho e branco",
                "Vermelho e preto"
            ],
            correta: 3
        },
        {
            pergunta: "Qual é o apelido carinhoso que mais uso com você?",
            alternativas: [
                "Mor",
                "Princesa",
                "Vida",
                "Neném"
            ],
            correta: 0
        },
        {
            pergunta: "Qual foi o primeiro presente que te dei?",
            alternativas: [
                "Uma cartinha",
                "Um chocolate",
                "Arrozvaldo",
                "Uma flor"
            ],
            correta: 2
        },
        {
            pergunta: "Qual é o meu maior sonho ao seu lado?",
            alternativas: [
                "Viajar pelo mundo",
                "Casar",
                "Comprar um carro",
                "Construir uma casa"
            ],
            correta: 1
        },
        {
            pergunta: "O que eu mais amo em você?",
            alternativas: [
                "Seu sorriso",
                "Seu cabelo",
                "Sua voz",
                "Seus olhos"
            ],
            correta: 3
        },
        {
            pergunta: "Quem deve ser sempre o centro do nosso relacionamento?",
            alternativas: [
                "Deus",
                "Eu",
                "Você",
                "Nossos sonhos"
            ],
            correta: 0
        }
    ];

    const inicio = document.getElementById("inicio-quiz");
    const jogo = document.getElementById("jogo-quiz");
    const resultado = document.getElementById("resultado-quiz");
    const pergunta = document.getElementById("pergunta-quiz");
    const alternativas = document.getElementById("alternativas-quiz");
    const feedback = document.getElementById("feedback-quiz");
    const proxima = document.getElementById("proxima-pergunta");
    const progresso = document.getElementById("progresso-quiz");
    const contador = document.getElementById("contador-quiz");
    const pontuacao = document.getElementById("pontuacao-quiz");
    const recordeTexto = document.getElementById("recorde-quiz");
    const celebracao = document.getElementById("celebracao-quiz");

    if (!inicio || !jogo || !resultado) return;

    const chaveRecorde = "nosso-amor-recorde-quiz";

    let recorde = Number(localStorage.getItem(chaveRecorde)) || 0;
    let atual = 0;
    let acertos = 0;
    let respondeu = false;

    recordeTexto.textContent = `Seu recorde: ${recorde}/15`;

    function criarCoracoes(quantidade = 20) {
        for (let i = 0; i < quantidade; i++) {
            const coracao = document.createElement("span");

            coracao.className = "coracao-celebracao-quiz";
            coracao.textContent = "♥";
            coracao.style.left = Math.random() * 100 + "%";
            coracao.style.fontSize = 15 + Math.random() * 30 + "px";
            coracao.style.animationDelay = Math.random() * 0.7 + "s";

            celebracao.appendChild(coracao);

            setTimeout(() => coracao.remove(), 3500);
        }
    }

    function comecarQuiz() {
        atual = 0;
        acertos = 0;

        inicio.hidden = true;
        resultado.hidden = true;
        jogo.hidden = false;

        mostrarPergunta();
    }

    function mostrarPergunta() {
        respondeu = false;

        const dados = perguntas[atual];

        pergunta.textContent = dados.pergunta;
        contador.textContent = `Pergunta ${atual + 1} de ${perguntas.length}`;
        pontuacao.textContent = `${acertos} acertos`;

        progresso.style.width =
            (atual / perguntas.length * 100) + "%";

        alternativas.innerHTML = "";
        feedback.textContent = "";
        feedback.className = "";
        proxima.hidden = true;

        dados.alternativas.forEach((texto, indice) => {
            const botao = document.createElement("button");

            botao.type = "button";
            botao.className = "alternativa-quiz";
            botao.textContent = texto;

            botao.addEventListener("click", () => {
                responder(indice);
            });

            alternativas.appendChild(botao);
        });
    }

    function responder(indice) {
        if (respondeu) return;

        respondeu = true;

        const dados = perguntas[atual];
        const botoes = alternativas.querySelectorAll("button");

        botoes.forEach(botao => {
            botao.disabled = true;
        });

        botoes[dados.correta].classList.add("correta");

        if (indice === dados.correta) {
            acertos++;

            const mensagens = [
                "Acertou, mor! Você me conhece mesmo! ♥",
                "Isso aí, minha princesa! ♥",
                "Você é incrível, meu amor!",
                "Sabia que você ia acertar! ♡",
                "Meu coração fica feliz assim! ♥"
            ];

            feedback.textContent =
                mensagens[Math.floor(Math.random() * mensagens.length)];

            feedback.className = "acerto";

            criarCoracoes();
        } else {
            botoes[indice].classList.add("errada");

            feedback.textContent =
                "Errou, mor! Mas continuo te amando do mesmo jeitinho. ♥";

            feedback.className = "erro";
        }

        pontuacao.textContent = `${acertos} acertos`;

        progresso.style.width =
            ((atual + 1) / perguntas.length * 100) + "%";

        proxima.textContent =
            atual === perguntas.length - 1
                ? "VER MEU RESULTADO ♥"
                : "PRÓXIMA PERGUNTA →";

        proxima.hidden = false;
    }

    function finalizarQuiz() {
        jogo.hidden = true;
        resultado.hidden = false;

        if (acertos > recorde) {
            recorde = acertos;

            localStorage.setItem(chaveRecorde, recorde);

            recordeTexto.textContent = `Seu recorde: ${recorde}/15`;
        }

        const titulo = document.getElementById("titulo-resultado-quiz");
        const total = document.getElementById("total-acertos-quiz");
        const mensagem = document.getElementById("mensagem-resultado-quiz");
        const icone = document.getElementById("icone-resultado-quiz");

        total.textContent = `${acertos}/15`;

        if (acertos === 15) {
            icone.textContent = "👑";
            titulo.textContent = "VOCÊ ME CONHECE PERFEITAMENTE!";

            mensagem.textContent =
                "Meu amor, você acertou absolutamente tudo! " +
                "É incrível perceber como você conhece cada pequeno detalhe meu. " +
                "Mas sabe o que é ainda mais incrível? Ter você na minha vida. " +
                "Quero casar com você, realizar nossos sonhos e construir uma família " +
                "com Deus sempre no centro de tudo. Que esse seja apenas o começo " +
                "de uma história que vamos viver para sempre. Eu te amo, mor! ♥";

            criarCoracoes(80);

        } else if (acertos >= 11) {
            icone.textContent = "♥";
            titulo.textContent = "VOCÊ ME CONHECE MUITO BEM!";

            mensagem.textContent =
                "Quase gabaritou, mor! Amo saber que você guarda tantos detalhes " +
                "da nossa história no coração. Eu te amo infinitamente!";

            criarCoracoes(40);

        } else if (acertos >= 6) {
            icone.textContent = "♡";
            titulo.textContent = "MANDOU BEM, MEU AMOR!";

            mensagem.textContent =
                "Ainda temos muitos detalhes para descobrir um sobre o outro. " +
                "E quero passar a vida inteira descobrindo cada um deles com você.";

            criarCoracoes(25);

        } else {
            icone.textContent = "♥";
            titulo.textContent = "VAMOS TENTAR DE NOVO, MOR?";

            mensagem.textContent =
                "Não importa quantas perguntas você acertou. " +
                "Você continua sendo a resposta certa para o meu coração. " +
                "Eu te amo, minha princesa!";
        }
    }

    proxima.addEventListener("click", () => {
        if (!respondeu) return;

        atual++;

        if (atual < perguntas.length) {
            mostrarPergunta();
        } else {
            finalizarQuiz();
        }
    });

    document.getElementById("iniciar-quiz")
        .addEventListener("click", comecarQuiz);

    document.getElementById("reiniciar-quiz")
        .addEventListener("click", comecarQuiz);

})();

// ===== CONTAGEM REGRESSIVA E BLOQUEIO DO APP =====

(function () {

    function iniciarBloqueio() {

        const telaBloqueio = document.getElementById("bloqueio-app");

        if (!telaBloqueio) return;

        let intervaloContador;
        let intervaloCoracoes;
        let bloqueado = false;

        // ===== CINCO TOQUES SECRETOS =====

let toquesSecretos = 0;
let ultimoToque = 0;

const coracaoSecreto = telaBloqueio.querySelector(
    ".coracao-bloqueio"
);

coracaoSecreto.addEventListener("click", () => {

    const agora = Date.now();

    if (agora - ultimoToque > 1500) {
        toquesSecretos = 0;
    }

    ultimoToque = agora;
    toquesSecretos++;

    if (toquesSecretos === 5) {

        toquesSecretos = 0;

        const senha = prompt("Digite a senha secreta:");

        if (senha === SENHA_SECRETA) {

            localStorage.setItem(
                CHAVE_ACESSO_SECRETO,
                "liberado"
            );

            liberarApp();

        } else if (senha !== null) {

            alert("Senha incorreta!");

        }
    }
});

        function criarCoracao() {
            const coracao = document.createElement("span");

            coracao.className = "coracao-flutuante-bloqueio";
            coracao.textContent = "♥";
            coracao.style.left = Math.random() * 95 + "%";
            coracao.style.fontSize = 12 + Math.random() * 25 + "px";

            telaBloqueio.appendChild(coracao);

            setTimeout(() => coracao.remove(), 7500);
        }

        function comemorarLiberacao() {

            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                return;
            }

            for (let i = 0; i < 60; i++) {

                const coracao = document.createElement("span");

                coracao.className = "coracao-flutuante-bloqueio";
                coracao.textContent = "♥";

                coracao.style.position = "fixed";
                coracao.style.zIndex = "999999";
                coracao.style.left = Math.random() * 100 + "%";
                coracao.style.fontSize = 15 + Math.random() * 35 + "px";
                coracao.style.animationDelay = Math.random() * 2 + "s";

                document.body.appendChild(coracao);

                setTimeout(() => coracao.remove(), 9500);
            }
        }

        function liberarApp() {

            clearInterval(intervaloContador);
            clearInterval(intervaloCoracoes);

            telaBloqueio.hidden = true;

            document.body.classList.remove("app-bloqueado");

            if (bloqueado) {
                bloqueado = false;
                comemorarLiberacao();
            }
        }

        function atualizarContador() {

            const agora = Date.now();

            const diferenca = DATA_LIBERACAO.getTime() - agora;

            if (diferenca <= 0) {
                liberarApp();
                return;
            }

            const totalSegundos = Math.ceil(diferenca / 1000);

            const dias = Math.floor(totalSegundos / 86400);

            const horas = Math.floor(
                (totalSegundos % 86400) / 3600
            );

            const minutos = Math.floor(
                (totalSegundos % 3600) / 60
            );

            const segundos = totalSegundos % 60;

            document.getElementById("bloqueio-dias").textContent =
                String(dias).padStart(2, "0");

            document.getElementById("bloqueio-horas").textContent =
                String(horas).padStart(2, "0");

            document.getElementById("bloqueio-minutos").textContent =
                String(minutos).padStart(2, "0");

            document.getElementById("bloqueio-segundos").textContent =
                String(segundos).padStart(2, "0");
        }

        const acessoAutorizado =
    localStorage.getItem(CHAVE_ACESSO_SECRETO) === "liberado";

if (Date.now() < DATA_LIBERACAO.getTime() && !acessoAutorizado) {

            bloqueado = true;

            document.body.classList.add("app-bloqueado");

            telaBloqueio.hidden = false;

            intervaloContador = setInterval(atualizarContador, 1000);

            intervaloCoracoes = setInterval(criarCoracao, 600);

            atualizarContador();

        } else {
            liberarApp();
        }

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden && bloqueado) {
                atualizarContador();
            }
        });
    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", iniciarBloqueio);

    } else {

        iniciarBloqueio();
    }

})();

// ===== BLOQUEAR NOVAMENTE O DISPOSITIVO =====

(function () {

    function criarBotaoBloquear() {

        const autorizado =
            localStorage.getItem(CHAVE_ACESSO_SECRETO) === "liberado";

        if (!autorizado) return;

        if (Date.now() >= DATA_LIBERACAO.getTime()) return;

        const botao = document.createElement("button");

        botao.id = "botao-bloquear-novamente";
        botao.textContent = "🔒";

        botao.title = "Bloquear novamente este dispositivo";
        botao.setAttribute("aria-label", botao.title);

        botao.addEventListener("click", () => {

            const confirmar = confirm(
                "Deseja bloquear novamente este dispositivo?"
            );

            if (confirmar) {

                localStorage.removeItem(CHAVE_ACESSO_SECRETO);

                window.location.reload();

            }

        });

        document.body.appendChild(botao);

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            criarBotaoBloquear
        );

    } else {

        criarBotaoBloquear();

    }

})();

// ==============================
// NOSSA PROMESSA DE AMOR
// ==============================

(function () {

    function iniciarPromessa() {

        const chave = "nosso-amor-promessa";

        const coracao = document.getElementById("coracao-promessa");
        const circulo = document.getElementById("circulo-promessa");
        const porcentagem = document.getElementById("porcentagem-promessa");
        const barra = document.getElementById("progresso-promessa");
        const instrucao = document.getElementById("instrucao-promessa");

        const desafio = document.getElementById("desafio-promessa");
        const declaracao = document.getElementById("declaracao-promessa");
        const data = document.getElementById("data-promessa");
        const celebracao = document.getElementById("celebracao-promessa");

        if (!coracao) return;

        let progresso = 0;
        let intervalo = null;
        let concluida = false;

        // ATUALIZAR PROGRESSO

        function atualizarProgresso() {

            porcentagem.textContent = progresso + "%";

            barra.style.width = progresso + "%";

            circulo.style.setProperty(
                "--progresso",
                progresso + "%"
            );

            if (progresso >= 75) {

                instrucao.textContent =
                    "Está quase, meu amor... ♥";

            } else if (progresso >= 40) {

                instrucao.textContent =
                    "Nosso amor está cada vez mais forte...";

            } else if (progresso > 0) {

                instrucao.textContent =
                    "Continue segurando, mor...";

            } else {

                instrucao.textContent =
                    "Pressione e segure o coração, mor...";

            }

        }

        // CHUVA DE CORAÇÕES

        function comemorar() {

            for (let i = 0; i < 60; i++) {

                const particula = document.createElement("span");

                particula.className =
                    "coracao-celebracao-promessa";

                particula.textContent =
                    Math.random() > 0.5 ? "♥" : "♡";

                particula.style.left =
                    Math.random() * 100 + "%";

                particula.style.fontSize =
                    15 + Math.random() * 25 + "px";

                particula.style.animationDelay =
                    Math.random() * 1.5 + "s";

                celebracao.appendChild(particula);

                setTimeout(() => {

                    particula.remove();

                }, 5000);

            }

        }

        // REVELAR A DECLARAÇÃO

        function revelarPromessa(dataSalva, animar) {

            concluida = true;

            clearInterval(intervalo);
            intervalo = null;

            progresso = 100;

            atualizarProgresso();

            desafio.hidden = true;
            declaracao.hidden = false;

            data.textContent =
                "Promessa revelada em " + dataSalva;

            if (animar) {

                comemorar();

                declaracao.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }

        }

        // FINALIZAR O DESAFIO

        function concluirPromessa() {

            const hoje = new Date().toLocaleDateString("pt-BR");

            localStorage.setItem(chave, hoje);

            revelarPromessa(hoje, true);

        }

        // COMEÇAR A SEGURAR

        function comecar() {

            if (concluida || intervalo !== null) return;

            intervalo = setInterval(() => {

                progresso = Math.min(progresso + 1, 100);

                atualizarProgresso();

                if (progresso === 100) {

                    concluirPromessa();

                }

            }, 60);

        }

        // SOLTAR O CORAÇÃO

        function parar() {

            clearInterval(intervalo);
            intervalo = null;

            if (!concluida) {

                progresso = 0;

                atualizarProgresso();

            }

        }

        // CONTROLES PARA PC E CELULAR

        coracao.addEventListener("pointerdown", (evento) => {

            if (evento.button !== 0) return;

            evento.preventDefault();

            coracao.setPointerCapture(evento.pointerId);

            comecar();

        });

        coracao.addEventListener("pointerup", parar);

        coracao.addEventListener("pointercancel", parar);

        coracao.addEventListener("lostpointercapture", parar);

        coracao.addEventListener("contextmenu", (evento) => {

            evento.preventDefault();

        });

        // CONTROLE PELO TECLADO

        coracao.addEventListener("keydown", (evento) => {

            if (evento.key === " " || evento.key === "Enter") {

                evento.preventDefault();

                comecar();

            }

        });

        coracao.addEventListener("keyup", (evento) => {

            if (evento.key === " " || evento.key === "Enter") {

                evento.preventDefault();

                parar();

            }

        });

        coracao.addEventListener("blur", parar);

        window.addEventListener("blur", parar);

        document.addEventListener("visibilitychange", () => {

            if (document.hidden) parar();

        });

        // VERIFICAR SE JÁ FOI DESBLOQUEADA

        const promessaSalva = localStorage.getItem(chave);

        if (promessaSalva) {

            revelarPromessa(promessaSalva, false);

        }

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarPromessa
        );

    } else {

        iniciarPromessa();

    }

})();

/* ================================= */
/* NOSSO POTE DE AMOR DIÁRIO         */
/* ================================= */

(function () {

    function iniciarPoteAmor() {

        const tela = document.getElementById("pote-amor");

        if (!tela) return;

        const CHAVE_POTE = "nosso-amor-pote-diario";

        // MENSAGENS ROMÂNTICAS

        const mensagensBase = [

            "Você é uma das respostas mais lindas das minhas orações.",

            "Se eu pudesse escolher novamente, escolheria você.",

            "Seu sorriso é meu lugar favorito.",

            "Eu amo até os pequenos detalhes que você nem percebe em si mesma.",

            "Quero construir uma vida inteira ao seu lado.",

            "Meu lugar favorito é onde você estiver.",

            "Você transformou dias comuns em lembranças especiais.",

            "Amo quando você me chama de mor.",

            "Seus olhos são uma das coisas mais lindas que já vi.",

            "Meu coração encontrou um lar em você.",

            "Quero envelhecer segurando sua mão.",

            "Você merece todo o amor que existe neste mundo.",

            "Meu sonho é acordar todos os dias ao seu lado.",

            "Mesmo longe, você continua pertinho do meu coração.",

            "Que Deus seja sempre o centro da nossa história.",

            "O amor é paciente, o amor é bondoso. — 1 Coríntios 13:4.",

            "Tudo posso naquele que me fortalece. — Filipenses 4:13.",

            "O amor jamais acaba. — 1 Coríntios 13:8.",

            "Que nossas orações sejam sempre maiores que nossos medos.",

            "Quero agradecer a Deus por cada momento ao seu lado.",

            "Quando estiver triste, lembre-se de que pode contar comigo.",

            "Tenho orgulho da mulher que você é.",

            "Nunca duvide da sua capacidade de realizar seus sonhos.",

            "Você não precisa ser perfeita para ser amada por mim.",

            "Nos dias difíceis, quero ser seu abraço e seu descanso.",

            "Eu acredito em você e em todos os seus sonhos.",

            "Você é muito mais forte do que imagina.",

            "Quero comemorar cada uma das suas conquistas.",

            "Se a saudade virasse abraço, você estaria nos meus braços agora.",

            "Queria poder atravessar a tela e te dar um beijo.",

            "Até alguns minutos longe de você já me deixam com saudade.",

            "Tem dias em que tudo que eu preciso é ouvir sua voz.",

            "Queria estar deitado ao seu lado agora.",

            "A melhor parte da saudade é quando finalmente posso te abraçar.",

            "Ainda vamos brincar juntos na chuva.",

            "Quero viajar com você e conhecer lugares históricos.",

            "Um dia vamos escolher cada detalhe da nossa casa.",

            "Mal posso esperar pelo dia do nosso casamento.",

            "Quero construir uma família cheia de amor e da presença de Deus.",

            "Ainda vamos conquistar nossos carros e realizar nossos sonhos.",

            "Quero viver aventuras e também domingos tranquilos com você.",

            "Meu futuro fica muito mais bonito quando imagino você nele.",

            "Te amo, disgraça. Sim, até quando você me irrita.",

            "Você roubou meu coração e nem pediu autorização.",

            "Meu passatempo favorito é te perturbar e depois te encher de beijos.",

            "Você tem sorte de ter um branquinho tão apaixonado assim.",

            "Eu dividiria meu macarrão com batata frita com você. Isso é amor verdadeiro.",

            "Até o Arrozvaldo sabe que eu te amo.",

            "Você é minha notificação favorita.",

            "Se amar você fosse uma profissão, eu trabalharia sem folga.",

            "Não existe atualização capaz de melhorar o amor que sinto por você.",

            "Você é o motivo de muitos dos meus sorrisos bobos.",

            "Obrigado por fazer parte da minha história.",

            "Quero continuar descobrindo coisas novas sobre você.",

            "Seu abraço tem um jeito especial de acalmar meu coração.",

            "Eu amo a sua companhia, até quando não estamos fazendo nada.",

            "Quero cuidar do seu coração com carinho e respeito.",

            "Você faz meus dias terem mais cor.",

            "Amo imaginar todas as memórias que ainda vamos criar.",

            "Que nunca nos faltem diálogo, carinho e compreensão.",

            "Quero aprender a amar você melhor a cada dia.",

            "Nenhuma distância diminui o carinho que sinto por você.",

            "Você é linda até nos dias em que não se sente assim.",

            "Eu amo seu jeitinho, suas manias e suas risadas.",

            "Quero que você sempre se sinta segura para conversar comigo.",

            "Que nossa história seja escrita com amor, fé e paciência.",

            "A melhor coisa que podemos fazer é crescer juntos.",

            "Quero estar presente tanto nas pequenas quanto nas grandes conquistas.",

            "Você merece flores, cartinhas, abraços e muito carinho.",

            "Nunca quero deixar de demonstrar o quanto você é importante.",

            "Meu coração sorri quando penso em você.",

            "Alicia, você é uma pessoa muito especial para mim.",

            "Eu te amo hoje e quero continuar escolhendo você amanhã."

        ];

        // CRIAR AS 365 MENSAGENS

        const complementos = [

            "",

            " Nunca se esqueça disso, meu amor.",

            " Que Deus abençoe sempre a nossa caminhada.",

            " Receba um abraço bem apertado do seu branquinho.",

            " Guarde esse papelzinho como mais uma lembrança do meu carinho."

        ];

        const mensagens = complementos.flatMap(
            complemento => mensagensBase.map(
                mensagem => mensagem + complemento
            )
        );

        // ELEMENTOS DA TELA

        const pote = document.getElementById("pote-animado");

        const botao = document.getElementById("retirar-papel");

        const espera = document.getElementById("espera-pote");

        const contador = document.getElementById("contador-pote");

        const papel = tela.querySelector(".papel-aberto-pote");

        const texto = document.getElementById("texto-mensagem-pote");

        const dataMensagem = document.getElementById("data-mensagem-pote");

        const total = document.getElementById("total-pote");

        const progresso = document.getElementById("progresso-pote");

        const historico = document.getElementById("lista-historico-pote");

        const celebracao = document.getElementById("celebracao-pote");

        const instrucao = document.getElementById("instrucao-pote");

        if (
            !pote || !botao || !espera || !contador ||
            !papel || !texto || !dataMensagem ||
            !total || !progresso || !historico ||
            !celebracao || !instrucao
        ) {

            console.warn("Confira os elementos do Pote de Amor.");

            return;

        }

        // RECUPERAR PROGRESSO SALVO

        let descobertas = [];

        try {

            const dados = JSON.parse(
                localStorage.getItem(CHAVE_POTE) || "[]"
            );

            if (Array.isArray(dados)) {

                descobertas = dados;

            }

        } catch (erro) {

            console.warn("Não foi possível recuperar o pote.", erro);

        }

        let sorteando = false;

        // DATA ATUAL

        function hoje() {

            const agora = new Date();

            const ano = agora.getFullYear();

            const mes = String(
                agora.getMonth() + 1
            ).padStart(2, "0");

            const dia = String(
                agora.getDate()
            ).padStart(2, "0");

            return `${ano}-${mes}-${dia}`;

        }

        function formatarData(data) {

            return data.split("-").reverse().join("/");

        }

        function mensagemDeHoje() {

            return descobertas.find(
                item => item.data === hoje()
            );

        }

        // MOSTRAR PAPELZINHO

        function mostrarMensagem(item) {

            texto.textContent = mensagens[item.indice];

            dataMensagem.textContent =
                "Descoberto em " + formatarData(item.data);

            papel.hidden = false;

        }

        // ATUALIZAR PROGRESSO

        function atualizarProgresso() {

            total.textContent =
                `${descobertas.length} de ${mensagens.length} mensagens descobertas`;

            progresso.style.width =
                `${descobertas.length / mensagens.length * 100}%`;

        }

        // HISTÓRICO

        function atualizarHistorico() {

            historico.innerHTML = "";

            if (descobertas.length === 0) {

                const aviso = document.createElement("p");

                aviso.textContent =
                    "Seus papelzinhos descobertos aparecerão aqui.";

                historico.appendChild(aviso);

                return;

            }

            [...descobertas].reverse().forEach(item => {

                const card = document.createElement("div");

                card.className = "item-historico-pote";

                const data = document.createElement("small");

                data.textContent = formatarData(item.data);

                const mensagem = document.createElement("p");

                mensagem.textContent = mensagens[item.indice];

                card.appendChild(data);

                card.appendChild(mensagem);

                historico.appendChild(card);

            });

        }

        // CHUVA DE CORAÇÕES

        function chuvaDeCoracoes() {

            for (let i = 0; i < 40; i++) {

                const coracao = document.createElement("span");

                coracao.className = "coracao-celebracao-pote";

                coracao.textContent = Math.random() > 0.5
                    ? "♥"
                    : "♡";

                coracao.style.left =
                    Math.random() * 100 + "%";

                coracao.style.fontSize =
                    15 + Math.random() * 25 + "px";

                coracao.style.animationDelay =
                    Math.random() * 1.5 + "s";

                celebracao.appendChild(coracao);

                setTimeout(() => {

                    coracao.remove();

                }, 5000);

            }

        }

        // CONTAGEM REGRESSIVA ATÉ MEIA-NOITE

        function atualizarContador() {

            const agora = new Date();

            const amanha = new Date(agora);

            amanha.setHours(24, 0, 0, 0);

            const restante = Math.max(
                0,
                amanha.getTime() - agora.getTime()
            );

            const segundosTotais = Math.ceil(
                restante / 1000
            );

            const horas = Math.floor(
                segundosTotais / 3600
            );

            const minutos = Math.floor(
                (segundosTotais % 3600) / 60
            );

            const segundos = segundosTotais % 60;

            contador.textContent = [

                horas,
                minutos,
                segundos

            ].map(
                numero => String(numero).padStart(2, "0")
            ).join(":");

        }

        // VERIFICAR DISPONIBILIDADE

        function atualizarPote() {

            if (sorteando) return;

            const mensagemAtual = mensagemDeHoje();

            if (mensagemAtual) {

                mostrarMensagem(mensagemAtual);

            } else {

                papel.hidden = true;

            }

            if (descobertas.length >= mensagens.length) {

                botao.disabled = true;

                botao.textContent = "POTE COMPLETO ♥";

                espera.hidden = true;

                instrucao.textContent =
                    "365 lembranças de amor! Você descobriu todos os meus papelzinhos.";

                return;

            }

            if (mensagemAtual) {

                botao.disabled = true;

                botao.textContent =
                    "PAPELZINHO DE HOJE RETIRADO ♥";

                espera.hidden = false;

                instrucao.textContent =
                    "Seu próximo papelzinho está esperando por você amanhã.";

                atualizarContador();

            } else {

                botao.disabled = false;

                botao.textContent =
                    "RETIRAR MEU PAPELZINHO ♥";

                espera.hidden = true;

                instrucao.textContent =
                    "Tem um novo pedacinho do meu amor esperando por você!";

            }

        }

        // SORTEAR PAPELZINHO

        botao.addEventListener("click", () => {

            if (
                sorteando ||
                mensagemDeHoje() ||
                descobertas.length >= mensagens.length
            ) return;

            sorteando = true;

            botao.disabled = true;

            pote.classList.add("balancando");

            botao.textContent = "PREPARANDO SEU PAPELZINHO...";

            setTimeout(() => {

                const usados = new Set(
                    descobertas.map(item => item.indice)
                );

                const disponiveis = mensagens
                    .map((_, indice) => indice)
                    .filter(indice => !usados.has(indice));

                const sorteado = disponiveis[
                    Math.floor(
                        Math.random() * disponiveis.length
                    )
                ];

                const novoPapel = {

                    indice: sorteado,

                    data: hoje()

                };

                descobertas.push(novoPapel);

                try {

                    localStorage.setItem(
                        CHAVE_POTE,
                        JSON.stringify(descobertas)
                    );

                } catch (erro) {

                    descobertas.pop();

                    sorteando = false;

                    pote.classList.remove("balancando");

                    atualizarPote();

                    alert("Não foi possível salvar seu papelzinho.");

                    return;

                }

                pote.classList.remove("balancando");

                sorteando = false;

                mostrarMensagem(novoPapel);

                atualizarProgresso();

                atualizarHistorico();

                atualizarPote();

                chuvaDeCoracoes();

                papel.scrollIntoView({

                    behavior: "smooth",

                    block: "center"

                });

            }, 800);

        });

        // INICIALIZAÇÃO

        atualizarProgresso();

        atualizarHistorico();

        atualizarPote();

        setInterval(atualizarPote, 1000);

        document.addEventListener(
            "visibilitychange",
            () => {

                if (!document.hidden) {

                    atualizarPote();

                }

            }
        );

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarPoteAmor
        );

    } else {

        iniciarPoteAmor();

    }

})();

// ==========================================
// NOSSO MASCOTE VIRTUAL — ARROZVALDO
// ==========================================

(function () {

    function iniciarArrozvaldo() {

        const CHAVE_MASCOTE = "nosso-amor-arrozvaldo";

        const corpo = document.getElementById("corpo-arrozvaldo");
        const fala = document.getElementById("fala-arrozvaldo");
        const efeitos = document.getElementById("efeitos-arrozvaldo");

        if (!corpo || !fala || !efeitos) return;

        const agora = Date.now();

        let mascote = {
            fome: 100,
            felicidade: 100,
            energia: 100,
            nivel: 1,
            xp: 0,
            carinhos: 0,
            refeicoes: 0,
            brincadeiras: 0,
            nascimento: agora,
            ultimaAtualizacao: agora,
            dormindoAte: 0
        };

        try {

            const salvo = JSON.parse(
                localStorage.getItem(CHAVE_MASCOTE)
            );

            if (salvo) {
                mascote = { ...mascote, ...salvo };
            }

        } catch (erro) {
            console.warn("Erro ao carregar Arrozvaldo.", erro);
        }

        let animacao = null;
        let ultimoCuidado = 0;

        function salvarMascote() {

            try {

                localStorage.setItem(
                    CHAVE_MASCOTE,
                    JSON.stringify(mascote)
                );


            } catch (erro) {
                console.warn("Não foi possível salvar o mascote.");
            }

        }

        function limitar(valor) {
            return Math.max(0, Math.min(100, valor));
        }

        function sortear(lista) {
            return lista[Math.floor(Math.random() * lista.length)];
        }

        function escrever(id, texto) {

            const elemento = document.getElementById(id);

            if (elemento) {
                elemento.textContent = texto;
            }

        }

        function atualizarBarra(id, valor) {

            const elemento = document.getElementById(id);

            if (elemento) {
                elemento.style.width = limitar(valor) + "%";
            }

        }

        // NECESSIDADES EM TEMPO REAL

        function atualizarNecessidades() {

            const momento = Date.now();

            const inicio = Math.min(
                mascote.ultimaAtualizacao,
                momento
            );

            const horas = (momento - inicio) / 3600000;

            const horasDormindo = Math.max(
                0,
                Math.min(momento, mascote.dormindoAte) - inicio
            ) / 3600000;

            const horasAcordado = Math.max(
                0,
                horas - horasDormindo
            );

            mascote.fome = limitar(
                mascote.fome - horas * 2
            );

            mascote.felicidade = limitar(
                mascote.felicidade - horas * 1.5
            );

            mascote.energia = limitar(
                mascote.energia
                - horasAcordado * 2
                + horasDormindo * 300
            );

            mascote.ultimaAtualizacao = momento;

            if (mascote.dormindoAte <= momento) {
                mascote.dormindoAte = 0;
            }

        }

        // FRASES DO ARROZVALDO

        const frasesFelizes = [

            "Mamãe, você é a melhor do mundo! ♡",

            "Eu amo muito você e o papai!",

            "Sou o arroz mais amado desse mundo!",

            "Papai escolheu a melhor mamãe para mim!",

            "Posso ganhar um beijinho?",

            "Nossa família é a mais linda!",

            "Mamãe, não esquece de dar carinho no papai também!",

            "Meu coraçãozinho é todinho de vocês!",

            "Arrozvaldo ama a mamãe e o papai!",

            "Quero ficar com vocês para sempre!"

        ];

        const frasesComFome = [

            "Mamãe, minha barriguinha está roncando...",

            "Será que tem um arrozinho para mim?",

            "Estou com fominha, mamãe!",

            "Aceito comida e beijinhos!"

        ];

        const frasesTristes = [

            "Estava com saudades de você, mamãe...",

            "Posso ganhar um pouquinho de carinho?",

            "Queria um abraço bem apertado!",

            "Fica um pouquinho comigo?"

        ];

        const frasesCansadas = [

            "Mamãe, estou ficando sonolento...",

            "Acho que preciso de uma sonequinha.",

            "Me coloca para dormir?",

            "Estou cansadinho... Zzz..."

        ];

        function atualizarHumor() {

            corpo.classList.remove("triste", "dormindo");

            if (mascote.dormindoAte > Date.now()) {

                corpo.classList.remove("feliz");
                corpo.classList.add("dormindo");

                escrever("humor-arrozvaldo", "Dormindo... Zzz");
                return;

            }

            if (mascote.fome < 30) {

                corpo.classList.add("triste");
                escrever("humor-arrozvaldo", "Com fominha");

            } else if (mascote.felicidade < 30) {

                corpo.classList.add("triste");
                escrever("humor-arrozvaldo", "Precisando de carinho");

            } else if (mascote.energia < 25) {

                escrever("humor-arrozvaldo", "Muito cansadinho");

            } else if (
                mascote.fome >= 80 &&
                mascote.felicidade >= 80 &&
                mascote.energia >= 80
            ) {

                escrever("humor-arrozvaldo", "Muito feliz ♡");

            } else {

                escrever("humor-arrozvaldo", "Feliz ♡");

            }

        }

        function falarAutomaticamente() {

            if (mascote.dormindoAte > Date.now()) {

                fala.textContent = "Zzz... Sonhando com a mamãe e o papai.";

            } else if (mascote.fome < 30) {

                fala.textContent = sortear(frasesComFome);

            } else if (mascote.felicidade < 30) {

                fala.textContent = sortear(frasesTristes);

            } else if (mascote.energia < 25) {

                fala.textContent = sortear(frasesCansadas);

            } else {

                fala.textContent = sortear(frasesFelizes);

            }

        }

        // ATUALIZAR A TELA

        function atualizarMascote() {

            escrever(
                "nivel-arrozvaldo",
                "Nível " + mascote.nivel
            );

            escrever(
                "xp-arrozvaldo",
                mascote.nivel === 50
                    ? "NÍVEL MÁXIMO ♡"
                    : mascote.xp + "/100 XP"
            );

            atualizarBarra(
                "progresso-xp-mascote",
                mascote.nivel === 50 ? 100 : mascote.xp
            );

            escrever(
                "valor-fome-mascote",
                Math.round(mascote.fome) + "%"
            );

            escrever(
                "valor-felicidade-mascote",
                Math.round(mascote.felicidade) + "%"
            );

            escrever(
                "valor-energia-mascote",
                Math.round(mascote.energia) + "%"
            );

            atualizarBarra(
                "barra-fome-mascote",
                mascote.fome
            );

            atualizarBarra(
                "barra-felicidade-mascote",
                mascote.felicidade
            );

            atualizarBarra(
                "barra-energia-mascote",
                mascote.energia
            );

            const dias = Math.max(
                0,
                Math.floor(
                    (Date.now() - mascote.nascimento) / 86400000
                )
            );

            escrever("dias-arrozvaldo", dias);
            escrever("carinhos-arrozvaldo", mascote.carinhos);
            escrever("refeicoes-arrozvaldo", mascote.refeicoes);
            escrever("brincadeiras-arrozvaldo", mascote.brincadeiras);

            const dormindo = mascote.dormindoAte > Date.now();

            document.getElementById(
                "alimentar-arrozvaldo"
            ).disabled = dormindo;

            document.getElementById(
                "carinho-arrozvaldo"
            ).disabled = dormindo;

            document.getElementById(
                "brincar-arrozvaldo"
            ).disabled = dormindo;

            escrever(
                "dormir-arrozvaldo",
                dormindo ? "☀️ Acordar" : "🌙 Dormir"
            );

            atualizarHumor();
            salvarMascote();

        }

        // EFEITOS E ANIMAÇÕES

        function criarEfeitos(simbolo, quantidade = 10) {

            for (let i = 0; i < quantidade; i++) {

                const efeito = document.createElement("span");

                efeito.className = "efeito-mascote";
                efeito.textContent = simbolo;

                efeito.style.left =
                    (10 + Math.random() * 80) + "%";

                efeito.style.animationDelay =
                    (Math.random() * 0.5) + "s";

                efeitos.appendChild(efeito);

                setTimeout(() => efeito.remove(), 2800);

            }

        }

        function animarFelicidade() {

            clearTimeout(animacao);

            corpo.classList.remove("triste", "dormindo");
            corpo.classList.add("feliz");

            animacao = setTimeout(() => {

                corpo.classList.remove("feliz");
                atualizarHumor();

            }, 1800);

        }

        // SISTEMA DE EXPERIÊNCIA

        function ganharXP(quantidade) {

            if (mascote.nivel >= 50) return;

            mascote.xp += quantidade;

            while (
                mascote.xp >= 100 &&
                mascote.nivel < 50
            ) {

                mascote.xp -= 100;
                mascote.nivel++;

                fala.textContent =
                    "Mamãe! Cheguei ao nível "
                    + mascote.nivel + "!";

                criarEfeitos("✨", 20);

            }

            if (mascote.nivel === 50) {

                mascote.xp = 0;

                fala.textContent =
                    "Nível máximo! Obrigado por todo o amor, mamãe e papai! ♡";

                criarEfeitos("👑", 20);

            }

        }

        function podeCuidar() {

            atualizarNecessidades();

            if (mascote.dormindoAte > Date.now()) {
                atualizarMascote();
                return false;
            }

            if (Date.now() - ultimoCuidado < 1200) {
                return false;
            }

            ultimoCuidado = Date.now();

            return true;

        }

        // ALIMENTAR

        document.getElementById(
            "alimentar-arrozvaldo"
        ).addEventListener("click", () => {

            if (!podeCuidar()) return;

            if (mascote.fome >= 95) {

                fala.textContent =
                    "Minha barriguinha já está cheia, mamãe!";

                atualizarMascote();
                return;

            }

            mascote.fome = limitar(mascote.fome + 25);

            mascote.felicidade = limitar(
                mascote.felicidade + 5
            );

            mascote.refeicoes++;

            fala.textContent = sortear([

                "NHAM NHAM! Que delícia!",

                "Obrigado pela comidinha, mamãe!",

                "Barriguinha feliz, coração feliz!",

                "Arrozvaldo está alimentado!"

            ]);

            ganharXP(15);
            criarEfeitos("🍚");
            animarFelicidade();
            atualizarMascote();

        });

        // DAR CARINHO

        document.getElementById(
            "carinho-arrozvaldo"
        ).addEventListener("click", () => {

            if (!podeCuidar()) return;

            const precisaCarinho = mascote.felicidade < 95;

            mascote.felicidade = limitar(
                mascote.felicidade + 20
            );

            mascote.carinhos++;

            fala.textContent = sortear([

                "Eu te amo, mamãe!",

                "Mais carinho, por favor!",

                "Meu coraçãozinho está quentinho!",

                "Sou o mascote mais amado do mundo!",

                "Manda um beijinho para o papai também!"

            ]);

            if (precisaCarinho) {
                ganharXP(10);
            }

            criarEfeitos("💗", 15);
            animarFelicidade();
            atualizarMascote();

        });

        // BRINCAR

        document.getElementById(
            "brincar-arrozvaldo"
        ).addEventListener("click", () => {

            if (!podeCuidar()) return;

            if (mascote.energia < 15) {

                fala.textContent =
                    "Estou cansadinho, mamãe. Preciso dormir!";

                atualizarMascote();
                return;

            }

            if (mascote.fome < 15) {

                fala.textContent =
                    "Preciso comer antes de brincar!";

                atualizarMascote();
                return;

            }

            mascote.felicidade = limitar(
                mascote.felicidade + 25
            );

            mascote.energia = limitar(
                mascote.energia - 15
            );

            mascote.fome = limitar(
                mascote.fome - 5
            );

            mascote.brincadeiras++;

            fala.textContent = sortear([

                "EBAAAA! Vamos brincar!",

                "Isso foi muito divertido!",

                "Olha como eu consigo pular!",

                "Mamãe, você é minha melhor amiga!"

            ]);

            ganharXP(20);
            criarEfeitos("✨", 15);
            animarFelicidade();
            atualizarMascote();

        });

        // DORMIR E ACORDAR

        document.getElementById(
            "dormir-arrozvaldo"
        ).addEventListener("click", () => {

            atualizarNecessidades();

            if (mascote.dormindoAte > Date.now()) {

                mascote.dormindoAte = 0;

                fala.textContent =
                    "Bom dia, mamãe! Estava sonhando com vocês!";

                criarEfeitos("☀️");

            } else {

                if (mascote.energia >= 95) {

                    fala.textContent =
                        "Ainda não estou com soninho, mamãe!";

                    atualizarMascote();
                    return;

                }

                mascote.dormindoAte =
                    Date.now() + 20 * 60 * 1000;

                fala.textContent =
                    "Boa noite, mamãe! Me acorda daqui a 20 minutinhos...";

                criarEfeitos("💤");

            }

            atualizarMascote();

        });

        // TOCAR NO MASCOTE

        corpo.addEventListener("click", () => {

            atualizarNecessidades();
            falarAutomaticamente();

            if (!mascote.dormindoAte) {

                criarEfeitos("♡", 5);
                animarFelicidade();

            }

            atualizarMascote();

        });

        // ATUALIZAÇÃO AUTOMÁTICA

        setInterval(() => {

            const estavaDormindo = mascote.dormindoAte > 0;

            atualizarNecessidades();

            if (estavaDormindo && !mascote.dormindoAte) {

                fala.textContent =
                    "Acordei, mamãe! Estou cheio de energia!";

            }

            atualizarMascote();

        }, 15000);

        setInterval(() => {

            const tela = document.getElementById("arrozvaldo");

            if (tela.classList.contains("ativa")) {

                if (Date.now() - ultimoCuidado > 10000) {
                    falarAutomaticamente();
                }

            }

        }, 30000);

        document.addEventListener(
            "visibilitychange",
            () => {

                if (!document.hidden) {

                    atualizarNecessidades();
                    atualizarMascote();

                }

            }
        );

        atualizarNecessidades();
        atualizarMascote();
        falarAutomaticamente();

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarArrozvaldo
        );

    } else {

        iniciarArrozvaldo();

    }

})();


// ==========================================
// NOSSAS CONQUISTAS DO AMOR
// ==========================================

(function () {

    function iniciarConquistas() {

        const CHAVE = "nosso-amor-conquistas";

        const tela = document.getElementById("conquistas");
        const lista = document.getElementById("lista-conquistas");
        const notificacao = document.getElementById("notificacao-conquista");
        const efeitos = document.getElementById("efeitos-conquistas");

        if (!tela || !lista || !notificacao || !efeitos) return;

        let desbloqueadas = {};
        let filtroAtual = "todas";
        let filaNotificacoes = [];
        let notificando = false;
        let ultimaRenderizacao = "";

        function ler(chave, padrao) {

            try {

                const valor = localStorage.getItem(chave);

                return valor === null
                    ? padrao
                    : JSON.parse(valor);

            } catch {
                return padrao;
            }

        }

        const salvas = ler(CHAVE, {});

        if (salvas && typeof salvas === "object"
            && !Array.isArray(salvas)) {

            desbloqueadas = salvas;

        }

        function salvar() {

            try {

                localStorage.setItem(
                    CHAVE,
                    JSON.stringify(desbloqueadas)
                );

            } catch (erro) {

                console.warn(
                    "Não foi possível salvar as conquistas.",
                    erro
                );

            }

        }

        function contarLista(chave) {

            const dados = ler(chave, []);

            return Array.isArray(dados)
                ? dados.length
                : 0;

        }

        function contarCartinhas() {

            let total = 0;

            for (let i = 1; i <= 7; i++) {

                if (ler("nosso-amor-cartinha-" + i, false) === true) {

                    total++;

                }

            }

            return total;

        }

        function contarCupons() {

            const dados = ler("nosso-amor-cupons", {});

            return dados && typeof dados === "object"
                ? Object.values(dados).filter(Boolean).length
                : 0;

        }

        function dadosMascote() {

            return ler("nosso-amor-arrozvaldo", {}) || {};

        }

        function totalCuidados() {

            const mascote = dadosMascote();

            return (Number(mascote.carinhos) || 0)
                + (Number(mascote.refeicoes) || 0)
                + (Number(mascote.brincadeiras) || 0);

        }

        // LISTA DAS 20 CONQUISTAS

        const conquistas = [

            {
                id: "primeira-cartinha",
                icone: "💌",
                nome: "Primeiras palavras",
                descricao: "Abra sua primeira cartinha de amor.",
                meta: 1,
                progresso: contarCartinhas
            },

            {
                id: "todas-cartinhas",
                icone: "💗",
                nome: "Cartas do coração",
                descricao: "Abra todas as 7 cartinhas.",
                meta: 7,
                progresso: contarCartinhas
            },

            {
                id: "primeiro-motivo",
                icone: "🌹",
                nome: "Primeiro motivo",
                descricao: "Descubra seu primeiro motivo de amor.",
                meta: 1,
                progresso: () => contarLista("nosso-amor-100-motivos")
            },

            {
                id: "dez-motivos",
                icone: "💕",
                nome: "Um amor sem motivos",
                descricao: "Descubra 10 motivos pelos quais eu te amo.",
                meta: 10,
                progresso: () => contarLista("nosso-amor-100-motivos")
            },

            {
                id: "cinquenta-motivos",
                icone: "💖",
                nome: "Amor infinito",
                descricao: "Descubra 50 motivos de amor.",
                meta: 50,
                progresso: () => contarLista("nosso-amor-100-motivos")
            },

            {
                id: "cem-motivos",
                icone: "💯",
                nome: "Cem razões para amar",
                descricao: "Descubra todos os 100 motivos.",
                meta: 100,
                progresso: () => contarLista("nosso-amor-100-motivos")
            },

            {
                id: "primeira-estrela",
                icone: "✨",
                nome: "Nossa primeira estrela",
                descricao: "Descubra sua primeira estrela.",
                meta: 1,
                progresso: () => contarLista("nosso-amor-estrelas")
            },

            {
                id: "todas-estrelas",
                icone: "🌌",
                nome: "Nosso universo inteiro",
                descricao: "Descubra todas as 12 estrelas.",
                meta: 12,
                progresso: () => contarLista("nosso-amor-estrelas")
            },

            {
                id: "primeiro-cupom",
                icone: "🎟️",
                nome: "Primeiro mimo",
                descricao: "Resgate seu primeiro cupom do amor.",
                meta: 1,
                progresso: contarCupons
            },

            {
                id: "dez-cupons",
                icone: "🎁",
                nome: "Princesa mimada",
                descricao: "Resgate 10 cupons do amor.",
                meta: 10,
                progresso: contarCupons
            },

            {
                id: "quiz-dez",
                icone: "🧠",
                nome: "Conhecendo meu amor",
                descricao: "Acerte pelo menos 10 perguntas do quiz.",
                meta: 10,
                progresso: () => Number(
                    ler("nosso-amor-recorde-quiz", 0)
                ) || 0
            },

            {
                id: "quiz-perfeito",
                icone: "👑",
                nome: "Você me conhece demais",
                descricao: "Acerte todas as 15 perguntas do quiz.",
                meta: 15,
                progresso: () => Number(
                    ler("nosso-amor-recorde-quiz", 0)
                ) || 0
            },

            {
                id: "primeiro-sonho",
                icone: "🏡",
                nome: "Nosso primeiro sonho",
                descricao: "Marque nosso primeiro sonho realizado.",
                meta: 1,
                progresso: () => contarLista("nosso-amor-sonhos")
            },

            {
                id: "todos-sonhos",
                icone: "💍",
                nome: "Construindo nosso futuro",
                descricao: "Realize todos os nossos 10 sonhos.",
                meta: 10,
                progresso: () => contarLista("nosso-amor-sonhos")
            },

            {
                id: "primeiro-papel",
                icone: "💌",
                nome: "Uma dose de amor",
                descricao: "Retire sua primeira mensagem do pote.",
                meta: 1,
                progresso: () => contarLista("nosso-amor-pote-diario")
            },

            {
                id: "sete-papeis",
                icone: "📅",
                nome: "Uma semana de amor",
                descricao: "Retire mensagens do pote em 7 dias diferentes.",
                meta: 7,
                progresso: () => contarLista("nosso-amor-pote-diario")
            },

            {
                id: "primeiro-cuidado",
                icone: "🍚",
                nome: "Mamãe do Arrozvaldo",
                descricao: "Cuide do nosso mascote pela primeira vez.",
                meta: 1,
                progresso: totalCuidados
            },

            {
                id: "cinquenta-carinhos",
                icone: "🧸",
                nome: "Filho mimado",
                descricao: "Dê 50 carinhos ao nosso Arrozvaldo.",
                meta: 50,
                progresso: () => Number(dadosMascote().carinhos) || 0
            },

            {
                id: "mascote-lendario",
                icone: "🔮",
                nome: "Arrozvaldo lendário",
                descricao: "Alcance o nível 50 do nosso mascote.",
                secreta: true,
                meta: 50,
                progresso: () => Number(dadosMascote().nivel) || 1
            },

            {
                id: "amor-lendario",
                icone: "🏆",
                nome: "Amor lendário",
                descricao: "Desbloqueie todas as outras 19 conquistas.",
                meta: 19,
                progresso: () => conquistas.filter(
                    conquista =>
                        conquista.id !== "amor-lendario" &&
                        desbloqueadas[conquista.id]
                ).length
            }

        ];

        // EFEITOS DE COMEMORAÇÃO

        function celebrarConquista() {

            const simbolos = ["✨", "♥", "⭐", "🏆"];

            for (let i = 0; i < 30; i++) {

                const particula = document.createElement("span");

                particula.className = "particula-conquista";

                particula.textContent = simbolos[
                    Math.floor(Math.random() * simbolos.length)
                ];

                particula.style.left =
                    Math.random() * 100 + "%";

                particula.style.animationDelay =
                    Math.random() * 0.6 + "s";

                efeitos.appendChild(particula);

                setTimeout(() => particula.remove(), 3800);

            }

        }

        // NOTIFICAÇÕES

        function mostrarProximaNotificacao() {

            if (notificando || filaNotificacoes.length === 0) return;

            notificando = true;

            const conquista = filaNotificacoes.shift();

            document.getElementById(
                "icone-notificacao-conquista"
            ).textContent = conquista.icone;

            document.getElementById(
                "nome-notificacao-conquista"
            ).textContent = conquista.nome;

            notificacao.hidden = false;

            celebrarConquista();

            setTimeout(() => {

                notificacao.hidden = true;

                setTimeout(() => {

                    notificando = false;
                    mostrarProximaNotificacao();

                }, 400);

            }, 3500);

        }

        // VERIFICAR NOVAS CONQUISTAS

        function verificarConquistas() {

            let mudou = false;

            conquistas.forEach(conquista => {

                if (desbloqueadas[conquista.id]) return;

                if (conquista.progresso() >= conquista.meta) {

                    desbloqueadas[conquista.id] =
                        new Date().toISOString();

                    filaNotificacoes.push(conquista);

                    mudou = true;

                }

            });

            if (mudou) {

                salvar();

            }

            if (tela.classList.contains("ativa")) {

                renderizarConquistas();
                mostrarProximaNotificacao();

            }

        }

        // CRIAR MEDALHAS

        function criarMedalha(conquista) {

            const liberada = Boolean(
                desbloqueadas[conquista.id]
            );

            const secreta =
                conquista.secreta && !liberada;

            const progresso = liberada
                ? conquista.meta
                : Math.min(
                    conquista.meta,
                    Math.max(0, conquista.progresso())
                );

            const porcentagem =
                progresso / conquista.meta * 100;

            const card = document.createElement("div");

            card.className =
                "item-conquista " +
                (liberada ? "desbloqueada" : "bloqueada");

            if (secreta) {
                card.classList.add("secreta");
            }

            const medalha = document.createElement("div");

            medalha.className = "medalha-conquista";

            medalha.textContent = liberada
                ? conquista.icone
                : secreta ? "❔" : "🔒";

            const info = document.createElement("div");

            info.className = "info-conquista";

            const titulo = document.createElement("h3");

            titulo.textContent = secreta
                ? "Conquista secreta"
                : conquista.nome;

            const descricao = document.createElement("p");

            descricao.textContent = secreta
                ? "Continue explorando nosso cantinho..."
                : conquista.descricao;

            const status = document.createElement("span");

            status.className = "status-conquista";

            status.textContent = liberada
                ? "✓ CONQUISTA DESBLOQUEADA"
                : "BLOQUEADA";

            info.appendChild(titulo);
            info.appendChild(descricao);
            info.appendChild(status);

            if (liberada) {

                const data = document.createElement("span");

                data.className = "data-conquista";

                data.textContent =
                    "Registrada em " +
                    new Date(
                        desbloqueadas[conquista.id]
                    ).toLocaleDateString("pt-BR");

                info.appendChild(data);

            } else if (!secreta) {

                const barra = document.createElement("div");

                barra.className = "mini-barra-conquista";

                const preenchimento = document.createElement("div");

                preenchimento.style.width =
                    porcentagem + "%";

                barra.appendChild(preenchimento);

                const texto = document.createElement("span");

                texto.className = "mini-progresso-conquista";

                texto.textContent =
                    progresso + "/" + conquista.meta;

                info.appendChild(barra);
                info.appendChild(texto);

            }

            card.appendChild(medalha);
            card.appendChild(info);

            if (liberada) {

                const check = document.createElement("span");

                check.className = "check-conquista";
                check.textContent = "✓";

                card.appendChild(check);

            }

            return card;

        }

        // ATUALIZAR TELA

        function renderizarConquistas() {

            const total = conquistas.length;

            const quantidade = conquistas.filter(
                conquista => desbloqueadas[conquista.id]
            ).length;

            const porcentagem = Math.round(
                quantidade / total * 100
            );

            const assinatura = JSON.stringify([

                filtroAtual,
                desbloqueadas,
                conquistas.map(c => c.progresso())

            ]);

            if (assinatura === ultimaRenderizacao) return;

            ultimaRenderizacao = assinatura;

            document.getElementById(
                "contador-conquistas"
            ).textContent =
                quantidade + " de " + total + " conquistas";

            document.getElementById(
                "progresso-conquistas"
            ).style.width = porcentagem + "%";

            document.getElementById(
                "porcentagem-conquistas"
            ).textContent = porcentagem + "% concluído";

            document.getElementById(
                "total-desbloqueadas"
            ).textContent = quantidade;

            document.getElementById(
                "total-bloqueadas"
            ).textContent = total - quantidade;

            document.getElementById(
                "final-conquistas"
            ).hidden = quantidade !== total;

            lista.innerHTML = "";

            const filtradas = conquistas.filter(conquista => {

                const liberada = Boolean(
                    desbloqueadas[conquista.id]
                );

                if (filtroAtual === "desbloqueadas") {
                    return liberada;
                }

                if (filtroAtual === "bloqueadas") {
                    return !liberada;
                }

                return true;

            });

            filtradas.sort((a, b) =>
                Number(Boolean(desbloqueadas[b.id])) -
                Number(Boolean(desbloqueadas[a.id]))
            );

            if (filtradas.length === 0) {

                const mensagem = document.createElement("p");

                mensagem.className = "lista-conquistas-vazia";

                mensagem.textContent =
                    filtroAtual === "desbloqueadas"
                        ? "Nenhuma conquista ainda. Nossa jornada está apenas começando! ♡"
                        : "Todas as conquistas foram desbloqueadas!";

                lista.appendChild(mensagem);

            } else {

                filtradas.forEach(conquista => {

                    lista.appendChild(
                        criarMedalha(conquista)
                    );

                });

            }

        }

        // FILTROS

        document.querySelectorAll("[data-filtro-conquista]")
            .forEach(botao => {

                botao.addEventListener("click", () => {

                    filtroAtual = botao.dataset.filtroConquista;

                    document.querySelectorAll(
                        "[data-filtro-conquista]"
                    ).forEach(item => {

                        item.classList.toggle(
                            "selecionado",
                            item === botao
                        );

                    });

                    renderizarConquistas();

                });

            });

        // VERIFICAR AO ENTRAR NA ABA

        const observador = new MutationObserver(() => {

            if (tela.classList.contains("ativa")) {

                verificarConquistas();

            }

        });

        observador.observe(tela, {

            attributes: true,
            attributeFilter: ["class"]

        });

        // VERIFICAÇÃO AUTOMÁTICA

        setInterval(() => {

            if (!document.hidden &&
                !document.body.classList.contains("app-bloqueado")) {

                verificarConquistas();

            }

        }, 2000);

        document.addEventListener("visibilitychange", () => {

            if (!document.hidden &&
                !document.body.classList.contains("app-bloqueado")) {

                verificarConquistas();

            }

        });

        renderizarConquistas();

        if (!document.body.classList.contains("app-bloqueado")) {

            verificarConquistas();

        }

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarConquistas
        );

    } else {

        iniciarConquistas();

    }

})();

/* =========================================
   NOVO MENU ROMÂNTICO — NOSSO AMOR
========================================= */

(function iniciarNovoMenu() {

    const menu = document.getElementById("menu-principal");

    const fraseDiaria = document.getElementById(
        "frase-diaria-menu"
    );

    if (!menu || !fraseDiaria) return;

    /* FRASES ROMÂNTICAS */

    const frases = [

        "Em todos os meus planos, existe um pedacinho de você.",

        "Entre tantas pessoas, meu coração escolheu você.",

        "Meu lugar favorito sempre será ao seu lado.",

        "Que Deus continue escrevendo nossa história de amor.",

        "Você é a parte mais bonita dos meus dias.",

        "Se eu pudesse escolher novamente, escolheria você.",

        "Meu futuro favorito é aquele em que estamos juntos.",

        "Até os dias mais simples ficam especiais com você.",

        "Seu sorriso é um dos meus presentes favoritos.",

        "Meu coração encontrou um lar no seu.",

        "Quero viver todos os capítulos da minha vida com você.",

        "A saudade só me lembra o quanto amo estar pertinho.",

        "Você é minha oração de agradecimento mais bonita.",

        "Meu amor por você cresce nos pequenos detalhes.",

        "Que nunca nos faltem abraços, carinho e Deus.",

        "Meu maior sonho é construir uma vida ao seu lado.",

        "Amo seu jeitinho, suas brincadeiras e cada detalhe seu.",

        "Não importa o dia, meu coração continua escolhendo você.",

        "Você faz meu mundo ficar mais bonito.",

        "Quero ser seu abraço favorito depois de um dia difícil.",

        "Minha princesa, nunca se esqueça do quanto é amada.",

        "Nossa história é meu capítulo favorito.",

        "Com você, até o silêncio se torna especial.",

        "Que nossos sonhos cresçam junto com nosso amor.",

        "De todas as minhas escolhas, amar você é a mais bonita.",

        "Você é aquele pensamento que me faz sorrir sozinho.",

        "Meu coração sempre encontra o caminho até você.",

        "Quero envelhecer ao seu lado, contando nossas histórias.",

        "Deus, você e eu. Essa é minha combinação favorita.",

        "Você merece todo o carinho que meu coração consegue oferecer.",

        "Hoje, amanhã e em todos os outros dias: eu escolho você."

    ];

    function atualizarFraseDiaria() {

        const hoje = new Date();

        const dia = Math.floor(
            Date.UTC(
                hoje.getFullYear(),
                hoje.getMonth(),
                hoje.getDate()
            ) / 86400000
        );

        const indice = dia % frases.length;

        fraseDiaria.textContent = frases[indice];

    }

    atualizarFraseDiaria();

    setInterval(atualizarFraseDiaria, 60000);

    document.addEventListener(
        "visibilitychange",
        atualizarFraseDiaria
    );

    /* ORGANIZAÇÃO DAS CATEGORIAS */

    const categorias = {

        "categoria-historia": [
            "tempo",
            "aniversarios",
            "fotos",
            "musicas"
        ],

        "categoria-amor": [
            "mensagem",
            "cartinhas",
            "motivos",
            "promessa",
            "pote-amor"
        ],

        "categoria-mundo": [
            "arrozvaldo",
            "universo",
            "quiz"
        ],

        "categoria-surpresas": [
            "cupons"
        ],

        "categoria-futuro": [
            "sonhos",
            "conquistas"
        ],

        "categoria-deus": [
            "versiculo"
        ]

    };

    /* VOLTAR PARA A CATEGORIA CORRETA */

    Object.entries(categorias).forEach(
        ([categoria, telas]) => {

            telas.forEach(id => {

                const tela = document.getElementById(id);

                if (!tela) return;

                const botao = tela.querySelector(
                    '.voltar[data-ir="menu-principal"]'
                );

                if (!botao) return;

                botao.dataset.ir = categoria;

                botao.textContent = "← Voltar à categoria";

            });

        }
    );

    /* NAVEGAÇÃO INFERIOR */

    Object.keys(categorias).forEach(id => {

        const tela = document.getElementById(id);

        if (!tela) return;

        const navegacao = document.createElement("nav");

        navegacao.className = "menu-navegacao";

        navegacao.setAttribute(
            "aria-label",
            "Navegação principal"
        );

        navegacao.innerHTML = `

            <button data-ir="menu-principal">
                <span>⌂</span>
                <small>Início</small>
            </button>

            <button data-ir="categoria-amor"
                class="${id === "categoria-amor"
                    ? "menu-nav-ativo" : ""}">

                <span>♡</span>
                <small>Nosso amor</small>

            </button>

            <button data-ir="categoria-surpresas"
                class="${id === "categoria-surpresas"
                    ? "menu-nav-ativo" : ""}">

                <span>🎁</span>
                <small>Surpresas</small>

            </button>

        `;

        tela.appendChild(navegacao);

        navegacao.querySelectorAll("[data-ir]")
            .forEach(botao => {

                botao.addEventListener("click", () => {

                    abrirTela(botao.dataset.ir);

                });

            });

        tela.style.paddingBottom = "100px";

    });

})();

/* =========================================
   FARMÁCIA DO AMOR
========================================= */

(function iniciarFarmacia() {

    const prateleira = document.getElementById(
        "prateleira-farmacia"
    );

    if (!prateleira) return;

    const modal = document.getElementById("modal-farmacia");

    const CHAVE = "nosso-amor-farmacia";

    /* OS 12 REMÉDIOS DO AMOR */

    const remedios = [

        {
            nome: "Antissaudade",
            icone: "💗",
            cor: "#f5a5c3",
            descricao: "Para quando sentir minha falta",
            mensagens: [
                "Feche os olhos e imagine meu abraço bem apertado.",
                "Mesmo longe, meu coração continua pertinho de você.",
                "Também sinto falta do seu jeitinho e da sua voz.",
                "Queria estar aí agora, fazendo carinho em você.",
                "Cada momento longe me faz valorizar ainda mais nossos encontros."
            ]
        },

        {
            nome: "Alegril",
            icone: "🌷",
            cor: "#efb4d6",
            descricao: "Para os dias tristes",
            mensagens: [
                "Você não precisa sorrir o tempo todo, meu amor.",
                "Quero estar ao seu lado nos dias bons e nos difíceis.",
                "Um dia ruim não diminui a pessoa maravilhosa que você é.",
                "Queria poder enxugar suas lágrimas e te encher de beijinhos.",
                "Pode contar comigo quando precisar conversar."
            ]
        },

        {
            nome: "Calmin",
            icone: "🌙",
            cor: "#bca6ed",
            descricao: "Para momentos de preocupação",
            mensagens: [
                "Não precisa resolver tudo de uma vez, mor.",
                "Respeite seu próprio tempo e seja gentil consigo mesma.",
                "Que Deus traga tranquilidade ao seu coração.",
                "Você pode descansar um pouquinho sem se sentir culpada.",
                "Um momento de cada vez, minha princesa."
            ]
        },

        {
            nome: "Autoestimol",
            icone: "👑",
            cor: "#efce93",
            descricao: "Para quando estiver insegura",
            mensagens: [
                "Queria que você pudesse se enxergar pelos meus olhos.",
                "Você é muito mais do que suas inseguranças.",
                "Amo cada detalhe desse seu jeitinho único.",
                "Você não precisa ser perfeita para ser amada.",
                "Sua beleza vai muito além daquilo que aparece no espelho."
            ]
        },

        {
            nome: "Abraçol",
            icone: "🧸",
            cor: "#e8b5a0",
            descricao: "Para os dias difíceis",
            mensagens: [
                "Receba um abraço virtual bem apertado.",
                "Queria te puxar para pertinho e fazer carinho no seu cabelo.",
                "Meu abraço sempre terá um espacinho reservado para você.",
                "Queria estar aí segurando sua mão.",
                "Imagine nós dois abraçadinhos, sem pressa de ir embora."
            ]
        },

        {
            nome: "Amorzina",
            icone: "💌",
            cor: "#ff94b7",
            descricao: "Uma dose extra de carinho",
            mensagens: [
                "Eu te amo em cada pequeno detalhe.",
                "Você é uma das partes mais bonitas da minha vida.",
                "Meu coração fica feliz só de pensar em você.",
                "Entre tantas pessoas, meu coração escolheu você.",
                "Amo nossas conversas, nossas brincadeiras e nosso jeitinho."
            ]
        },

        {
            nome: "Sonhol",
            icone: "😴",
            cor: "#a7b4e9",
            descricao: "Para uma noite tranquila",
            mensagens: [
                "Boa noite, minha princesa. Que Deus cuide do seu descanso.",
                "Espero que seus sonhos sejam tão lindos quanto seu sorriso.",
                "Queria estar aí te dando um beijinho de boa noite.",
                "Descanse, mor. Amanhã será um novo dia.",
                "Imagine meu carinho enquanto você fecha os olhinhos."
            ]
        },

        {
            nome: "Energizol",
            icone: "☀️",
            cor: "#f5c77b",
            descricao: "Para os dias de desânimo",
            mensagens: [
                "Tenho orgulho de cada pequeno esforço seu.",
                "Você não precisa fazer tudo perfeitamente.",
                "Cada pequeno passo também é uma conquista.",
                "Estou torcendo por você em cada desafio.",
                "Respeite seus limites e valorize suas conquistas."
            ]
        },

        {
            nome: "Févit",
            icone: "🕊️",
            cor: "#e4d6c7",
            descricao: "Para fortalecer sua fé",
            mensagens: [
                "Que Deus abençoe seu dia e proteja seu coração.",
                "Peço a Deus que cuide de você em todos os momentos.",
                "Que nossa história continue sendo guiada pela fé e pelo amor.",
                "Que Deus nos ensine a amar com paciência e respeito.",
                "Você é uma das razões pelas quais agradeço a Deus."
            ]
        },

        {
            nome: "Sorrisol",
            icone: "🌹",
            cor: "#ee9b9f",
            descricao: "Para fazer você sorrir",
            mensagens: [
                "Sabia que seu sorriso deixa meu dia mais bonito?",
                "O Arrozvaldo mandou dizer que ama a mamãe dele.",
                "Receita especial: muitos beijinhos e um abraço apertado.",
                "Você tem autorização para me encher de beijinhos.",
                "Eu te amo, disgraça! Agora imagina eu falando isso."
            ]
        },

        {
            nome: "Coragemil",
            icone: "🦋",
            cor: "#9fd8ce",
            descricao: "Para os momentos de medo",
            mensagens: [
                "Sentir medo não significa que você seja fraca.",
                "Acredito em você e respeito seu tempo.",
                "Não precisa enfrentar todos os desafios sozinha.",
                "Que Deus te dê sabedoria e coragem.",
                "Tenho orgulho de você por continuar tentando."
            ]
        },

        {
            nome: "Eternizol",
            icone: "💍",
            cor: "#d5b9ec",
            descricao: "Para sonhar com nosso futuro",
            mensagens: [
                "Sonho com o dia em que teremos nossa própria casa.",
                "Quero viajar com você e conhecer lugares históricos.",
                "Imagino nosso casamento e todos os detalhes desse dia.",
                "Quero construir uma família cheia de amor e fé com você.",
                "Ainda quero brincar na chuva e realizar tantos sonhos ao seu lado."
            ]
        }

    ];

    /* CRIAR 20 MENSAGENS POR POTINHO */

    const complementos = [
        "Eu te amo muito, minha princesa. ♡",
        "Nunca se esqueça do carinho que sinto por você. ♥",
        "Com todo amor do seu mor. ♡",
        "Que Deus abençoe nosso amor, hoje e sempre. ♥"
    ];

    remedios.forEach(remedio => {

        remedio.mensagens = remedio.mensagens.flatMap(
            mensagem => complementos.map(
                complemento => mensagem + " " + complemento
            )
        );

    });

    /* CARREGAR PROGRESSO */

    let dados;

    try {

        dados = JSON.parse(
            localStorage.getItem(CHAVE)
        );

    } catch {

        dados = null;

    }

    if (!dados || typeof dados !== "object") {

        dados = {
            total: 0,
            historico: [],
            favoritos: [],
            descobertos: [],
            recebidas: {}
        };

    }

    dados.total = Number(dados.total) || 0;
    dados.historico = dados.historico || [];
    dados.favoritos = dados.favoritos || [];
    dados.descobertos = dados.descobertos || [];
    dados.recebidas = dados.recebidas || {};

    let remedioAtual = null;
    let mensagemAtual = null;
    let abrindo = false;

    function salvar() {

        localStorage.setItem(
            CHAVE,
            JSON.stringify(dados)
        );

    }

    /* CRIAR OS POTINHOS */

    remedios.forEach((remedio, indice) => {

        const botao = document.createElement("button");

        botao.type = "button";

        botao.className = "remedio-farmacia";

        botao.dataset.remedio = indice;

        botao.style.setProperty(
            "--cor-remedio",
            remedio.cor
        );

        botao.innerHTML = `

            <div class="potinho-farmacia">

                <div class="tampa-farmacia"></div>

                <div class="gargalo-farmacia"></div>

                <div class="vidro-farmacia">

                    <div class="rotulo-farmacia">

                        <span>${remedio.icone}</span>

                        <b>${remedio.nome}</b>

                        <em>100% AMOR</em>

                    </div>

                </div>

            </div>

            <strong>${remedio.nome}</strong>

            <small>${remedio.descricao}</small>

            <span class="abrir-remedio">
                Abrir potinho ♡
            </span>

        `;

        botao.addEventListener("click", () => {

            if (abrindo) return;

            abrindo = true;

            botao.classList.add("abrindo");

            const reduzirMovimento = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            setTimeout(() => {

                botao.classList.remove("abrindo");

                abrindo = false;

                receberDose(indice);

            }, reduzirMovimento ? 0 : 700);

        });

        prateleira.appendChild(botao);

    });

    /* RECEBER UMA MENSAGEM */

    function receberDose(indice) {

        const remedio = remedios[indice];

        let recebidas = dados.recebidas[indice] || [];

        if (recebidas.length >= remedio.mensagens.length) {

            recebidas = [];

        }

        const disponiveis = remedio.mensagens
            .map((_, i) => i)
            .filter(i => !recebidas.includes(i));

        const sorteada = disponiveis[
            Math.floor(Math.random() * disponiveis.length)
        ];

        recebidas.push(sorteada);

        dados.recebidas[indice] = recebidas;

        remedioAtual = indice;

        mensagemAtual = {

            id: `${indice}-${sorteada}`,

            remedio: indice,

            mensagem: remedio.mensagens[sorteada],

            data: new Date().toISOString()

        };

        dados.total++;

        dados.historico.unshift({
            ...mensagemAtual
        });

        /* GUARDAR AS ÚLTIMAS 100 DOSES */

        dados.historico = dados.historico.slice(0, 100);

        if (!dados.descobertos.includes(indice)) {

            dados.descobertos.push(indice);

        }

        document.getElementById(
            "icone-modal-farmacia"
        ).textContent = remedio.icone;

        document.getElementById(
            "nome-modal-farmacia"
        ).textContent = remedio.nome;

        document.getElementById(
            "mensagem-modal-farmacia"
        ).textContent = mensagemAtual.mensagem;

        salvar();

        atualizarFarmacia();

        atualizarBotaoFavorito();

        if (!modal.open) {

            modal.showModal();

        }

        criarCoracoes(remedio.cor);

    }

    /* FAVORITAR MENSAGENS */

    const botaoFavorito = document.getElementById(
        "favoritar-farmacia"
    );

    function atualizarBotaoFavorito() {

        if (!mensagemAtual) return;

        const favoritado = dados.favoritos.some(
            item => item.id === mensagemAtual.id
        );

        botaoFavorito.classList.toggle(
            "favoritado",
            favoritado
        );

        botaoFavorito.textContent = favoritado
            ? "♥ MENSAGEM FAVORITADA"
            : "♡ FAVORITAR MENSAGEM";

    }

    botaoFavorito.addEventListener("click", () => {

        if (!mensagemAtual) return;

        const existe = dados.favoritos.some(
            item => item.id === mensagemAtual.id
        );

        if (existe) {

            dados.favoritos = dados.favoritos.filter(
                item => item.id !== mensagemAtual.id
            );

        } else {

            dados.favoritos.unshift({
                ...mensagemAtual
            });

        }

        salvar();

        atualizarFarmacia();

        atualizarBotaoFavorito();

    });

    /* OUTRA DOSE */

    document.getElementById(
        "nova-dose-farmacia"
    ).addEventListener("click", () => {

        if (remedioAtual !== null) {

            receberDose(remedioAtual);

        }

    });

    /* FECHAR MENSAGEM */

    document.getElementById(
        "fechar-modal-farmacia"
    ).addEventListener("click", () => {

        modal.close();

    });

    /* CRIAR REGISTROS */

    function criarRegistro(item, favorito) {

        const remedio = remedios[item.remedio];

        const registro = document.createElement("div");

        registro.className = "registro-farmacia";

        const titulo = document.createElement("h4");

        titulo.textContent =
            remedio.icone + " " + remedio.nome;

        const mensagem = document.createElement("p");

        mensagem.textContent = item.mensagem;

        const data = document.createElement("small");

        data.textContent = new Date(
            item.data
        ).toLocaleString("pt-BR");

        registro.append(titulo, mensagem, data);

        if (favorito) {

            const remover = document.createElement("button");

            remover.type = "button";

            remover.className =
                "remover-favorito-farmacia";

            remover.textContent = "Remover dos favoritos";

            remover.addEventListener("click", () => {

                dados.favoritos = dados.favoritos.filter(
                    fav => fav.id !== item.id
                );

                salvar();

                atualizarFarmacia();

                atualizarBotaoFavorito();

            });

            registro.appendChild(remover);

        }

        return registro;

    }

    /* ATUALIZAR ESTATÍSTICAS */

    function atualizarFarmacia() {

        document.getElementById(
            "total-doses-farmacia"
        ).textContent = dados.total;

        document.getElementById(
            "total-favoritos-farmacia"
        ).textContent = dados.favoritos.length;

        document.getElementById(
            "total-remedios-farmacia"
        ).textContent = `${dados.descobertos.length}/12`;

        prateleira.querySelectorAll(
            ".remedio-farmacia"
        ).forEach(botao => {

            botao.classList.toggle(
                "descoberto",
                dados.descobertos.includes(
                    Number(botao.dataset.remedio)
                )
            );

        });

        const favoritos = document.getElementById(
            "lista-favoritos-farmacia"
        );

        favoritos.replaceChildren();

        if (dados.favoritos.length === 0) {

            favoritos.innerHTML =
                "<p>Suas mensagens favoritas ficarão guardadas aqui. ♡</p>";

        } else {

            dados.favoritos.forEach(item => {

                favoritos.appendChild(
                    criarRegistro(item, true)
                );

            });

        }

        const historico = document.getElementById(
            "historico-farmacia"
        );

        historico.replaceChildren();

        if (dados.historico.length === 0) {

            historico.innerHTML =
                "<p>Suas doses de amor aparecerão aqui. ♡</p>";

        } else {

            dados.historico.forEach(item => {

                historico.appendChild(
                    criarRegistro(item, false)
                );

            });

        }

    }

    /* CHUVA DE CORAÇÕES */

    function criarCoracoes(cor) {

        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) return;

        const efeitos = document.getElementById(
            "efeitos-farmacia"
        );

        /* MOSTRAR OS EFEITOS SOBRE O MODAL */

        modal.appendChild(efeitos);

        efeitos.style.setProperty(
            "--cor-particula",
            cor
        );

        efeitos.replaceChildren();

        const simbolos = ["♥", "♡", "✧", "✦"];

        for (let i = 0; i < 25; i++) {

            const particula = document.createElement("span");

            particula.className = "particula-farmacia";

            particula.textContent = simbolos[
                Math.floor(Math.random() * simbolos.length)
            ];

            particula.style.left =
                Math.random() * 100 + "%";

            particula.style.fontSize =
                12 + Math.random() * 20 + "px";

            particula.style.animationDelay =
                Math.random() * .5 + "s";

            particula.style.setProperty(
                "--desvio",
                (Math.random() * 120 - 60) + "px"
            );

            particula.style.setProperty(
                "--cor-particula",
                cor
            );

            efeitos.appendChild(particula);

            setTimeout(() => {

                particula.remove();

            }, 3200);

        }

    }

    atualizarFarmacia();

})();

/* =========================================
   QUEBRA-CABEÇA DO AMOR
========================================= */

(function iniciarQuebraCabeca() {

    const tela = document.getElementById("quebra-cabeca");

    if (!tela) return;

    const $ = id => document.getElementById(id);

    const CHAVE = "nosso-amor-quebra-cabeca";

    const TOTAL_FOTOS = 36;
    const TOTAL_DESAFIOS = 108;

    const tabuleiro = $("tabuleiro-quebra");
    const areaJogo = $("area-jogo-quebra");
    const modalFoto = $("modal-foto-quebra");
    const modalVitoria = $("modal-vitoria-quebra");

    let foto = 1;
    let nivel = 3;

    let fotoPartida = 1;
    let nivelPartida = 3;

    let pecas = [];
    let selecionada = null;
    let movimentos = 0;
    let segundos = 0;
    let cronometro = null;
    let jogando = false;
    let inicioPartida = 0;

    let recordes;

    try {

        recordes = JSON.parse(
            localStorage.getItem(CHAVE)
        ) || {};

    } catch {

        recordes = {};

    }

    /* MENSAGENS DE VITÓRIA */

    const mensagens = [

        "Cada pedacinho da nossa história forma algo maravilhoso: nosso amor.",

        "Você é a peça que faltava no meu coração, minha princesa.",

        "Assim como esse quebra-cabeça, quero construir nossa vida pedacinho por pedacinho.",

        "Que Deus continue unindo cada pedacinho da nossa história.",

        "Mais uma lembrança nossa guardada com todo carinho.",

        "Amo cada momento que vivemos e todos aqueles que ainda vamos viver.",

        "Se nossa história fosse um quebra-cabeça, você seria minha peça favorita.",

        "Tenho orgulho de você, mor! Receba muitos beijinhos como recompensa.",

        "Que nunca nos faltem momentos lindos para guardar no coração.",

        "Entre milhões de pedacinhos no mundo, meu coração encontrou você.",

        "Nossa história é minha obra de arte favorita.",

        "Eu te amo, disgraça! Mais um desafio concluído. ♡"

    ];

    /* SALVAR RECORDES */

    function salvar() {

        localStorage.setItem(
            CHAVE,
            JSON.stringify(recordes)
        );

    }

    function caminhoFoto(numero) {

        return `./fotos/foto${numero}.jpeg`;

    }

    function chaveRecorde(numero, dificuldade) {

        return `${numero}-${dificuldade}`;

    }

    function formatarTempo(tempo) {

        const minutos = Math.floor(tempo / 60);

        const resto = tempo % 60;

        return String(minutos).padStart(2, "0")
            + ":"
            + String(resto).padStart(2, "0");

    }

    /* ESCOLHER FOTO */

    function atualizarFoto() {

        $("foto-selecionada-quebra").src =
            caminhoFoto(foto);

        $("numero-foto-quebra").textContent =
            String(foto).padStart(2, "0") + "/36";

    }

    $("foto-anterior-quebra").addEventListener(
        "click", () => {

            foto--;

            if (foto < 1) {

                foto = TOTAL_FOTOS;

            }

            atualizarFoto();

        }
    );

    $("proxima-foto-quebra").addEventListener(
        "click", () => {

            foto++;

            if (foto > TOTAL_FOTOS) {

                foto = 1;

            }

            atualizarFoto();

        }
    );

    $("foto-aleatoria-quebra").addEventListener(
        "click", () => {

            let novaFoto;

            do {

                novaFoto = Math.floor(
                    Math.random() * TOTAL_FOTOS
                ) + 1;

            } while (novaFoto === foto);

            foto = novaFoto;

            atualizarFoto();

        }
    );

    /* ESCOLHER DIFICULDADE */

    const botoesNivel = tela.querySelectorAll(
        "[data-nivel-quebra]"
    );

    botoesNivel.forEach(botao => {

        botao.addEventListener("click", () => {

            nivel = Number(
                botao.dataset.nivelQuebra
            );

            botoesNivel.forEach(item => {

                const ativo = item === botao;

                item.classList.toggle(
                    "selecionado",
                    ativo
                );

                item.setAttribute(
                    "aria-pressed",
                    String(ativo)
                );

            });

        });

    });

    /* EMBARALHAR PEÇAS */

    function embaralharPecas() {

        const quantidade =
            nivelPartida * nivelPartida;

        pecas = Array.from(
            { length: quantidade },
            (_, i) => i
        );

        do {

            for (
                let i = pecas.length - 1;
                i > 0;
                i--
            ) {

                const j = Math.floor(
                    Math.random() * (i + 1)
                );

                [pecas[i], pecas[j]] =
                    [pecas[j], pecas[i]];

            }

        } while (
            pecas.every((peca, i) => peca === i)
        );

    }

    /* CRONÔMETRO */

    function atualizarTempo() {

        if (!jogando) return;

        segundos = Math.floor(
            (Date.now() - inicioPartida) / 1000
        );

        $("tempo-quebra").textContent =
            formatarTempo(segundos);

    }

    function pararCronometro() {

        clearInterval(cronometro);

        cronometro = null;

    }

    function iniciarCronometro() {

        pararCronometro();

        segundos = 0;

        inicioPartida = Date.now();

        $("tempo-quebra").textContent = "00:00";

        cronometro = setInterval(
            atualizarTempo,
            250
        );

    }

    /* ATUALIZAR ESTATÍSTICAS */

    function atualizarEstatisticas() {

        $("movimentos-quebra").textContent =
            movimentos;

        const corretas = pecas.filter(
            (peca, indice) => peca === indice
        ).length;

        $("pecas-corretas-quebra").textContent =
            `${corretas}/${pecas.length}`;

    }

    /* DESENHAR TABULEIRO */

    function renderizarTabuleiro() {

        tabuleiro.replaceChildren();

        tabuleiro.style.setProperty(
            "--colunas-quebra",
            nivelPartida
        );

        pecas.forEach((peca, indice) => {

            const botao = document.createElement(
                "button"
            );

            botao.type = "button";

            botao.className = "peca-quebra";

            botao.setAttribute(
                "aria-label",
                `Peça ${indice + 1}`
            );

            const coluna = peca % nivelPartida;

            const linha = Math.floor(
                peca / nivelPartida
            );

            botao.style.backgroundImage =
                `url("${caminhoFoto(fotoPartida)}")`;

            botao.style.backgroundSize =
                `${nivelPartida * 100}% ${nivelPartida * 100}%`;

            botao.style.backgroundPosition =
                `${coluna / (nivelPartida - 1) * 100}% ` +
                `${linha / (nivelPartida - 1) * 100}%`;

            if (peca === indice) {

                botao.classList.add("correta");

            }

            if (selecionada === indice) {

                botao.classList.add("selecionada");

            }

            botao.addEventListener("click", () => {

                selecionarPeca(indice);

            });

            tabuleiro.appendChild(botao);

        });

        atualizarEstatisticas();

    }

    /* TROCAR PEÇAS */

    function selecionarPeca(indice) {

        if (!jogando) return;

        if (selecionada === null) {

            selecionada = indice;

            renderizarTabuleiro();

            return;

        }

        if (selecionada === indice) {

            selecionada = null;

            renderizarTabuleiro();

            return;

        }

        [pecas[selecionada], pecas[indice]] =
            [pecas[indice], pecas[selecionada]];

        selecionada = null;

        movimentos++;

        renderizarTabuleiro();

        verificarVitoria();

    }

    /* MOSTRAR RECORDE */

    function atualizarRecordeAtual() {

        const chave = chaveRecorde(
            fotoPartida,
            nivelPartida
        );

        const recorde = recordes[chave];

        $("recorde-atual-quebra").textContent =
            recorde
                ? `⏱️ ${formatarTempo(recorde.tempo)} | ` +
                  `🔄 ${recorde.movimentos} movimentos`
                : "Nenhum recorde ainda.";

    }

    /* COMEÇAR PARTIDA */

    function iniciarPartida() {

        pararCronometro();

        fotoPartida = foto;
        nivelPartida = nivel;

        movimentos = 0;
        segundos = 0;
        selecionada = null;
        jogando = true;

        tabuleiro.classList.remove("concluido");

        embaralharPecas();

        areaJogo.hidden = false;

        renderizarTabuleiro();

        atualizarRecordeAtual();

        iniciarCronometro();

        areaJogo.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

    $("iniciar-quebra").addEventListener(
        "click", () => {

            if (
                jogando &&
                !confirm("Deseja iniciar uma nova partida?")
            ) return;

            iniciarPartida();

        }
    );

    /* EMBARALHAR NOVAMENTE */

    $("embaralhar-quebra").addEventListener(
        "click", () => {

            if (
                jogando &&
                !confirm("Deseja reiniciar este desafio?")
            ) return;

            foto = fotoPartida;
            nivel = nivelPartida;

            atualizarFoto();

            botoesNivel.forEach(botao => {

                const ativo =
                    Number(botao.dataset.nivelQuebra)
                    === nivel;

                botao.classList.toggle(
                    "selecionado",
                    ativo
                );

                botao.setAttribute(
                    "aria-pressed",
                    String(ativo)
                );

            });

            iniciarPartida();

        }
    );

    /* ENCERRAR PARTIDA */

    $("sair-jogo-quebra").addEventListener(
        "click", () => {

            if (
                jogando &&
                !confirm("Deseja encerrar esta partida?")
            ) return;

            jogando = false;

            pararCronometro();

            areaJogo.hidden = true;

            $("iniciar-quebra").scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }
    );

    /* VER FOTO ORIGINAL */

    $("visualizar-foto-quebra").addEventListener(
        "click", () => {

            $("foto-original-quebra").src =
                caminhoFoto(fotoPartida);

            if (!modalFoto.open) {

                modalFoto.showModal();

            }

        }
    );

    $("fechar-foto-quebra").addEventListener(
        "click", () => {

            modalFoto.close();

        }
    );

    /* VERIFICAR VITÓRIA */

    function verificarVitoria() {

        const venceu = pecas.every(
            (peca, indice) => peca === indice
        );

        if (!venceu || !jogando) return;

        atualizarTempo();

        jogando = false;

        pararCronometro();

        tabuleiro.classList.add("concluido");

        const chave = chaveRecorde(
            fotoPartida,
            nivelPartida
        );

        const anterior = recordes[chave];

        const novoRecorde =
            !anterior ||
            segundos < anterior.tempo ||
            (
                segundos === anterior.tempo &&
                movimentos < anterior.movimentos
            );

        if (novoRecorde) {

            recordes[chave] = {

                tempo: segundos,

                movimentos: movimentos,

                data: new Date().toISOString()

            };

            salvar();

        }

        $("foto-vitoria-quebra").src =
            caminhoFoto(fotoPartida);

        $("tempo-final-quebra").textContent =
            formatarTempo(segundos);

        $("movimentos-final-quebra").textContent =
            movimentos;

        $("novo-recorde-quebra").hidden =
            !novoRecorde;

        $("mensagem-vitoria-quebra").textContent =
            mensagens[
                Math.floor(
                    Math.random() * mensagens.length
                )
            ];

        atualizarRecordeAtual();

        atualizarColecao();

        if (!modalVitoria.open) {

            modalVitoria.showModal();

        }

        celebrarVitoria();

    }

    /* FECHAR VITÓRIA */

    $("fechar-vitoria-quebra").addEventListener(
        "click", () => {

            modalVitoria.close();

        }
    );

    /* PRÓXIMA LEMBRANÇA */

    $("proximo-desafio-quebra").addEventListener(
        "click", () => {

            modalVitoria.close();

            foto = fotoPartida + 1;

            nivel = nivelPartida;

            if (foto > TOTAL_FOTOS) {

                foto = 1;

            }

            atualizarFoto();

            botoesNivel.forEach(botao => {

                const ativo =
                    Number(botao.dataset.nivelQuebra)
                    === nivel;

                botao.classList.toggle(
                    "selecionado",
                    ativo
                );

                botao.setAttribute(
                    "aria-pressed",
                    String(ativo)
                );

            });

            iniciarPartida();

        }
    );

    /* ÁLBUM DE CONQUISTAS */

    function atualizarColecao() {

        const colecao = $("colecao-quebra");

        colecao.replaceChildren();

        let total = 0;

        for (
            let numero = 1;
            numero <= TOTAL_FOTOS;
            numero++
        ) {

            const concluidos = [3, 4, 5].map(
                dificuldade => Boolean(
                    recordes[
                        chaveRecorde(
                            numero,
                            dificuldade
                        )
                    ]
                )
            );

            const estrelas = concluidos.filter(
                Boolean
            ).length;

            total += estrelas;

            const card = document.createElement(
                "div"
            );

            card.className = "foto-colecao-quebra";

            if (estrelas === 0) {

                card.classList.add("bloqueada");

            }

            if (estrelas === 3) {

                card.classList.add("completa");

            }

            const imagem = document.createElement(
                "img"
            );

            imagem.src = caminhoFoto(numero);

            imagem.loading = "lazy";

            imagem.alt = `Lembrança ${numero}`;

            card.appendChild(imagem);

            if (estrelas === 0) {

                const cadeado =
                    document.createElement("span");

                cadeado.className =
                    "cadeado-colecao-quebra";

                cadeado.textContent = "🔒";

                card.appendChild(cadeado);

            }

            const titulo =
                document.createElement("small");

            titulo.textContent =
                "Foto " +
                String(numero).padStart(2, "0");

            card.appendChild(titulo);

            const linhaEstrelas =
                document.createElement("div");

            linhaEstrelas.className =
                "estrelas-colecao-quebra";

            concluidos.forEach((concluido, i) => {

                const estrela =
                    document.createElement("span");

                estrela.textContent = "★";

                estrela.title =
                    ["Fácil", "Médio", "Difícil"][i];

                if (concluido) {

                    estrela.classList.add(
                        "conquistada"
                    );

                }

                linhaEstrelas.appendChild(estrela);

            });

            card.appendChild(linhaEstrelas);

            colecao.appendChild(card);

        }

        const porcentagem = Math.round(
            total / TOTAL_DESAFIOS * 100
        );

        $("total-concluidos-quebra").textContent =
            `${total}/${TOTAL_DESAFIOS}`;

        $("progresso-quebra").style.width =
            porcentagem + "%";

        $("porcentagem-quebra").textContent =
            `${porcentagem}% da coleção concluída`;

        $("recompensa-final-quebra").hidden =
            total !== TOTAL_DESAFIOS;

    }

    /* CHUVA DE CORAÇÕES */

    function celebrarVitoria() {

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) return;

        const efeitos = $("efeitos-quebra");

        modalVitoria.appendChild(efeitos);

        efeitos.replaceChildren();

        const simbolos = [
            "♥", "♡", "✧", "✦", "★"
        ];

        const cores = [
            "#f5b6d2",
            "#e7c095",
            "#ff83b4",
            "#d5b9ec"
        ];

        for (let i = 0; i < 40; i++) {

            const particula =
                document.createElement("span");

            particula.className =
                "particula-quebra";

            particula.textContent =
                simbolos[
                    Math.floor(
                        Math.random() * simbolos.length
                    )
                ];

            particula.style.left =
                Math.random() * 100 + "%";

            particula.style.fontSize =
                12 + Math.random() * 22 + "px";

            particula.style.color =
                cores[i % cores.length];

            particula.style.animationDelay =
                Math.random() * .7 + "s";

            particula.style.setProperty(
                "--desvio-quebra",
                (Math.random() * 160 - 80) + "px"
            );

            efeitos.appendChild(particula);

            setTimeout(() => {

                particula.remove();

            }, 4000);

        }

    }

    /* ENCERRAR AO SAIR DA ABA */

    const observador = new MutationObserver(() => {

        if (!tela.classList.contains("ativa")) {

            jogando = false;

            pararCronometro();

            areaJogo.hidden = true;

            if (modalFoto.open) {

                modalFoto.close();

            }

            if (modalVitoria.open) {

                modalVitoria.close();

            }

        }

    });

    observador.observe(tela, {

        attributes: true,

        attributeFilter: ["class"]

    });

    /* INICIALIZAR */

    atualizarFoto();

    atualizarColecao();

})();

/* =========================================
   CÁPSULAS DO TEMPO
========================================= */

(function iniciarCapsulas() {

    const tela = document.getElementById("capsulas");

    if (!tela) return;

    const $ = id => document.getElementById(id);

    const CHAVE = "nosso-amor-capsulas";

    const modal = $("modal-capsula");

    /* =====================================
       CARTAS E DATAS DE LIBERAÇÃO
    ===================================== */

    const capsulas = [

        {
            id: 1,
            titulo: "O começo de tudo",
            data: "2026-09-07",
            icone: "💗",
            cor: "#d6a6b9",
            mensagem: `Desde aquele dia 7 de setembro, minha vida começou a ganhar novas cores.

Eu não imaginava que uma conversa pudesse se transformar em algo tão especial. Aos poucos, você foi conquistando meu coração com seu jeitinho.

Sou muito feliz por ter encontrado você. Que esse seja apenas o começo de uma história linda, abençoada por Deus.`
        },

        {
            id: 2,
            titulo: "Nosso Natal",
            data: "2026-12-25",
            icone: "🎄",
            cor: "#a9c6ad",
            mensagem: `Neste Natal, quero agradecer a Deus por ter colocado você na minha vida.

Nenhum presente poderia substituir a felicidade que sinto por ter você comigo.

Espero que ainda possamos passar muitos Natais juntos, construindo nossas próprias tradições e enchendo nossa casa de amor.`
        },

        {
            id: 3,
            titulo: "Um novo ano ao seu lado",
            data: "2027-01-01",
            icone: "✨",
            cor: "#e7c095",
            mensagem: `Um novo ano começa, e entre todos os meus desejos existe um muito especial: continuar vivendo nossa história.

Quero compartilhar novas aventuras, superar dificuldades e realizar sonhos com você.

Que Deus abençoe cada dia deste novo ano e continue guiando nosso amor.`
        },

        {
            id: 4,
            titulo: "Meu lugar favorito",
            data: "2027-02-07",
            icone: "🏡",
            cor: "#e5b8a4",
            mensagem: `Descobri que meu lugar favorito não precisa ser um lugar específico.

Pode ser na garagem da sua casa, na escola ou em qualquer cantinho onde eu possa estar pertinho de você.

O que torna tudo especial é a sua companhia.`
        },

        {
            id: 5,
            titulo: "Seis meses da nossa história",
            data: "2027-03-07",
            icone: "🌷",
            cor: "#efb4d6",
            mensagem: `Hoje faz seis meses desde que começamos a conversar.

Olhar para trás e lembrar de como tudo começou me faz sorrir.

Obrigado por cada conversa, cada risada e cada demonstração de carinho. Quero continuar descobrindo novos motivos para amar você.`
        },

        {
            id: 6,
            titulo: "Para nunca esquecer",
            data: "2027-04-07",
            icone: "🦋",
            cor: "#bca6ed",
            mensagem: `Quero que você nunca esqueça o quanto é especial para mim.

Mesmo nos dias em que estiver insegura, lembre-se de que admiro muito mais do que sua aparência.

Amo sua personalidade, seus sonhos, seu sorriso e todos os pequenos detalhes que fazem você ser você.`
        },

        {
            id: 7,
            titulo: "Nossos pequenos sonhos",
            data: "2027-05-07",
            icone: "🌙",
            cor: "#a7b4e9",
            mensagem: `Quero brincar na chuva com você, viajar para lugares históricos e conhecer novos cantinhos do mundo.

Quero viver momentos simples e também realizar nossos maiores sonhos.

Não importa se demorarmos um pouco. O importante é construirmos tudo com amor, paciência e união.`
        },

        {
            id: 8,
            titulo: "Dia dos Namorados",
            data: "2027-06-12",
            icone: "🌹",
            cor: "#e69ca9",
            mensagem: `Feliz Dia dos Namorados, minha princesa!

Quero que nosso amor seja celebrado não apenas hoje, mas em cada pequeno gesto do nosso cotidiano.

Obrigado por ser minha companhia, minha parceira de sonhos e a pessoa com quem desejo compartilhar tantos momentos especiais.

Eu te amo muito, mor!`
        },

        {
            id: 9,
            titulo: "Uma carta de saudade",
            data: "2027-07-07",
            icone: "💌",
            cor: "#f5b6d2",
            mensagem: `Sempre que sinto sua falta, lembro dos momentos que já vivemos juntos.

Lembro do seu sorriso, da sua voz e do seu jeitinho.

Queria poder transformar toda essa saudade em um abraço bem apertado e muitos beijinhos.`
        },

        {
            id: 10,
            titulo: "Meu aniversário, meu presente",
            data: "2027-08-30",
            icone: "🎂",
            cor: "#efce93",
            mensagem: `Hoje é meu aniversário, mas quero aproveitar este dia para lembrar o quanto sou grato por ter você na minha vida.

Ter sua companhia e seu carinho é algo que valorizo muito.

Espero que ainda possamos comemorar muitos aniversários juntinhos.`
        },

        {
            id: 11,
            titulo: "Um ano da nossa história",
            data: "2027-09-07",
            icone: "👑",
            cor: "#e7c095",
            mensagem: `Hoje completamos um ano desde aquela primeira conversa.

Um ano desde que começamos a escrever os primeiros capítulos da nossa história.

Que venham muitos outros anos de companheirismo, respeito, carinho e fé.

Obrigado por fazer parte da minha vida, minha princesa.`
        },

        {
            id: 12,
            titulo: "Nosso pequeno Arrozvaldo",
            data: "2027-10-07",
            icone: "🍚",
            cor: "#c2a1e5",
            mensagem: `Você lembra do Arrozvaldo?

Nosso pequeno mascote representa uma das lembranças especiais que guardo com carinho.

Amo saber que até os pequenos presentes e nossas brincadeiras podem se transformar em histórias que são só nossas.`
        },

        {
            id: 13,
            titulo: "Quando tudo parecer difícil",
            data: "2027-11-07",
            icone: "🧸",
            cor: "#e8b5a0",
            mensagem: `Talvez, quando você abrir esta carta, esteja vivendo um dia maravilhoso. Talvez esteja passando por alguma dificuldade.

Independentemente disso, quero lembrar que você pode conversar comigo.

Quero aprender a cuidar do nosso amor também nos momentos difíceis, com compreensão, respeito e paciência.`
        },

        {
            id: 14,
            titulo: "Deus no centro de tudo",
            data: "2027-12-07",
            icone: "🕊️",
            cor: "#e4d6c7",
            mensagem: `Meu desejo é que Deus continue sendo o centro da nossa história.

Que Ele nos ensine a amar com paciência, a perdoar, a respeitar e a cuidar um do outro.

Que nossa fé seja uma base firme para todos os sonhos que desejamos realizar juntos.`
        },

        {
            id: 15,
            titulo: "Mais um ano de amor",
            data: "2028-01-01",
            icone: "🎆",
            cor: "#e7c095",
            mensagem: `Mais um ano começa.

Espero que tenhamos colecionado muitas lembranças bonitas até aqui e aprendido bastante um com o outro.

Que este novo capítulo seja cheio de oportunidades, felicidade e bênçãos para nós dois.`
        },

        {
            id: 16,
            titulo: "Nossa futura casa",
            data: null,
            icone: "🏠",
            cor: "#e5b8a4",
            mensagem: `Às vezes fico imaginando como será nossa futura casa.

Um cantinho com nossas coisas, nossas fotos, nossas risadas e nossas pequenas bagunças.

Mais importante do que a aparência da casa será o amor que construiremos dentro dela.

Espero que possamos realizar esse sonho juntos.`
        },

        {
            id: 17,
            titulo: "Dois anos de lembranças",
            data: "2028-09-07",
            icone: "📖",
            cor: "#d6a6b9",
            mensagem: `Dois anos desde que começamos a conversar.

Quantas coisas podem ter mudado desde o dia em que escrevi esta carta!

Espero que continuemos valorizando nossos pequenos momentos e encontrando novas maneiras de demonstrar nosso amor.

Nossa história merece ser cuidada todos os dias.`
        },

        {
            id: 18,
            titulo: "Nosso casamento dos sonhos",
            data: null,
            icone: "💍",
            cor: "#efce93",
            mensagem: `Um dos meus maiores sonhos é viver o dia do nosso casamento.

Imagino você linda, nossas famílias reunidas e Deus abençoando nossa união.

Não sei exatamente quando esse dia chegará, mas espero que possamos construir uma relação preparada para esse momento, com maturidade, amor e respeito.`
        },

        {
            id: 19,
            titulo: "Nossa futura família",
            data: null,
            icone: "👨‍👩‍👧‍👦",
            cor: "#b5cbb1",
            mensagem: `Quando penso no futuro, imagino uma família cheia de amor, fé e união.

Imagino nossos filhos, nossas brincadeiras e todos os momentos que poderemos compartilhar.

Que possamos construir esse futuro no momento certo, com responsabilidade, carinho e a bênção de Deus.`
        },

        {
            id: 20,
            titulo: "Nosso amor além do tempo",
            data: null,
            icone: "♾️",
            cor: "#d5b9ec",
            mensagem: `Se você está lendo esta última cápsula, muito tempo já se passou desde que escrevi estas palavras.

Espero que nosso amor tenha amadurecido e que tenhamos realizado muitos dos sonhos que conversávamos quando tudo estava começando.

Criei este pequeno aplicativo para guardar nossos sentimentos, nossas lembranças e nossos planos.

Mas nenhuma tecnologia poderia guardar completamente tudo o que sinto por você.

Que Deus continue abençoando nossa história.

Eu te amo, minha princesa.

Hoje, amanhã e para sempre.`
        }

    ];

    /* HORÁRIO DE BRASÍLIA */

capsulas.forEach(capsula => {

    capsula.liberacao = capsula.data
        ? new Date(
            capsula.data + "T00:00:00-03:00"
        ).getTime()
        : Infinity;

});

    /* CARREGAR PROGRESSO */

    let abertas;

    try {

        abertas = JSON.parse(
            localStorage.getItem(CHAVE)
        ) || {};

    } catch {

        abertas = {};

    }

    if (
        !abertas ||
        typeof abertas !== "object" ||
        Array.isArray(abertas)
    ) {

        abertas = {};

    }

    let filtro = "todas";

    let assinaturaAnterior = "";

    function salvar() {

        localStorage.setItem(
            CHAVE,
            JSON.stringify(abertas)
        );

    }

    /* FORMATAR DATA */

    function formatarData(capsula) {

            if (!capsula.data) {
        return "Sem data prevista";
    }

        return new Date(
            capsula.liberacao
        ).toLocaleDateString("pt-BR", {

            day: "numeric",

            month: "long",

            year: "numeric",

            timeZone: "America/Sao_Paulo"

        });

    }

    /* VERIFICAR ESTADO */

    function estadoCapsula(capsula) {

        if (abertas[capsula.id]) {

            return "aberta";

        }

        if (Date.now() >= capsula.liberacao) {

            return "disponivel";

        }

        return "bloqueada";

    }

    window.capsulasDisponiveisNossoAmor = function () {

    return capsulas.filter(
        capsula =>
            capsula.data &&
            estadoCapsula(capsula) === "disponivel"
    ).map(capsula => ({

        id: capsula.id,

        titulo: capsula.titulo

    }));

};

    /* TEMPO RESTANTE */

    function tempoRestante(capsula) {

        const total = Math.max(
            0,
            Math.ceil(
                (capsula.liberacao - Date.now()) / 1000
            )
        );

        return {

            dias: Math.floor(total / 86400),

            horas: Math.floor(
                total % 86400 / 3600
            ),

            minutos: Math.floor(
                total % 3600 / 60
            ),

            segundos: total % 60

        };

    }

    function textoRestante(capsula) {

            if (!capsula.data) {
        return "Quando chegar o nosso momento. ♡";
    }

        const tempo = tempoRestante(capsula);

        return `Faltam ${tempo.dias}d, ` +
            `${tempo.horas}h, ` +
            `${tempo.minutos}min e ` +
            `${tempo.segundos}s.`;

    }

    /* CRIAR ENVELOPES */

    function criarCard(capsula) {

        const estado = estadoCapsula(capsula);

        const card = document.createElement("div");

        card.className = `card-capsula ${estado}`;

        card.style.setProperty(
            "--cor-envelope",
            capsula.cor
        );

        card.innerHTML = `

            <div class="cabecalho-card-capsula">

                <div class="envelope-capsula">

                    <div class="envelope-corpo"></div>

                    <div class="envelope-dobra"></div>

                    <div class="envelope-tampa"></div>

                    <div class="envelope-selo">♥</div>

                </div>

                <div class="info-card-capsula">

                    <span class="numero-card-capsula">

                        CÁPSULA ${String(capsula.id).padStart(2, "0")}

                    </span>

                    <h4>
                        ${capsula.icone} ${capsula.titulo}
                    </h4>

                    <span class="data-card-capsula">

                        ${formatarData(capsula)}

                    </span>

                </div>

                <span class="status-card-capsula">

                    ${
                        estado === "aberta"
                            ? "💗"
                            : estado === "disponivel"
                                ? "🔓"
                                : "🔒"
                    }

                </span>

            </div>

        `;

        if (estado === "bloqueada") {

            const aviso = document.createElement("span");

            aviso.className = "estado-card-capsula";

            aviso.dataset.contadorCapsula = capsula.id;

            aviso.textContent = textoRestante(capsula);

            card.appendChild(aviso);

        } else {

            const botao = document.createElement("button");

            botao.type = "button";

            botao.className = "botao principal";

            botao.textContent =
                estado === "aberta"
                    ? "RELER MINHA CARTA ♥"
                    : "ABRIR MINHA CARTA ♥";

            botao.addEventListener("click", () => {

                abrirCapsula(capsula);

            });

            card.appendChild(botao);

        }

        return card;

    }

    /* RENDERIZAR LISTA */

    function renderizarCapsulas() {

        const lista = $("lista-capsulas");

        lista.replaceChildren();

        const filtradas = capsulas.filter(capsula => {

            const estado = estadoCapsula(capsula);

            if (filtro === "disponiveis") {

                return estado === "disponivel";

            }

            if (filtro === "abertas") {

                return estado === "aberta";

            }

            if (filtro === "bloqueadas") {

                return estado === "bloqueada";

            }

            return true;

        });

        const ordem = {

            disponivel: 0,

            aberta: 1,

            bloqueada: 2

        };

        filtradas.sort((a, b) => {

            return ordem[estadoCapsula(a)] -
                ordem[estadoCapsula(b)] ||
                a.liberacao - b.liberacao;

        });

        if (filtradas.length === 0) {

            const vazio = document.createElement("p");

            vazio.className = "lista-capsulas-vazia";

            vazio.textContent =
                "Nenhuma cápsula nesta categoria ainda. ♡";

            lista.appendChild(vazio);

            return;

        }

        filtradas.forEach(capsula => {

            lista.appendChild(
                criarCard(capsula)
            );

        });

    }

    /* FILTROS */

    tela.querySelectorAll(
        "[data-filtro-capsulas]"
    ).forEach(botao => {

        botao.addEventListener("click", () => {

            filtro = botao.dataset.filtroCapsulas;

            tela.querySelectorAll(
                "[data-filtro-capsulas]"
            ).forEach(item => {

                item.classList.toggle(
                    "selecionado",
                    item === botao
                );

                item.setAttribute(
                    "aria-pressed",
                    String(item === botao)
                );

            });

            renderizarCapsulas();

        });

    });

    /* ABRIR CARTA */

    function abrirCapsula(capsula) {

        if (
            estadoCapsula(capsula) === "bloqueada"
        ) return;

        const primeiraVez = !abertas[capsula.id];

        if (primeiraVez) {

            abertas[capsula.id] =
                new Date().toISOString();

            salvar();

        }

        $("titulo-modal-capsula").textContent =
            capsula.icone + " " + capsula.titulo;

        $("data-modal-capsula").textContent =
            formatarData(capsula);

        $("mensagem-modal-capsula").textContent =
            capsula.mensagem;

        modal.style.setProperty(
            "--cor-envelope",
            capsula.cor
        );

        if (!modal.open) {

            modal.showModal();

        }

        modal.scrollTop = 0;

        if (primeiraVez) {

            criarCoracoes();

        }

        atualizarTudo(true);

    }

    $("fechar-modal-capsula").addEventListener(
        "click", () => {

            modal.close();

        }
    );

    /* HISTÓRICO */

    function atualizarHistorico() {

        const historico = $("historico-capsulas");

        historico.replaceChildren();

        const reveladas = capsulas.filter(
            capsula => abertas[capsula.id]
        );

        reveladas.sort((a, b) => {

            return new Date(abertas[b.id]) -
                new Date(abertas[a.id]);

        });

        if (reveladas.length === 0) {

            const vazio = document.createElement("p");

            vazio.textContent =
                "Suas cartas reveladas ficarão guardadas aqui. ♡";

            historico.appendChild(vazio);

            return;

        }

        reveladas.forEach(capsula => {

            const registro = document.createElement("div");

            registro.className = "registro-capsula";

            const titulo = document.createElement("h4");

            titulo.textContent =
                capsula.icone + " " + capsula.titulo;

            const data = document.createElement("p");

            data.textContent =
                "Aberta em: " +
                new Date(
                    abertas[capsula.id]
                ).toLocaleString("pt-BR");

            const botao = document.createElement("button");

            botao.type = "button";

            botao.className = "botao";

            botao.textContent = "RELER CARTA ♥";

            botao.addEventListener("click", () => {

                abrirCapsula(capsula);

            });

            registro.append(titulo, data, botao);

            historico.appendChild(registro);

        });

    }

    /* ESTATÍSTICAS */

    function atualizarEstatisticas() {

        const totalAbertas = capsulas.filter(
            capsula => estadoCapsula(capsula) === "aberta"
        ).length;

        const totalBloqueadas = capsulas.filter(
            capsula => estadoCapsula(capsula) === "bloqueada"
        ).length;

        const porcentagem = Math.round(
            totalAbertas / capsulas.length * 100
        );

        $("total-capsulas").textContent =
            capsulas.length;

        $("abertas-capsulas").textContent =
            totalAbertas;

        $("bloqueadas-capsulas").textContent =
            totalBloqueadas;

        $("barra-capsulas").style.width =
            porcentagem + "%";

        $("porcentagem-capsulas").textContent =
            `${porcentagem}% das cápsulas abertas`;

        $("final-capsulas").hidden =
            totalAbertas !== capsulas.length;

    }

    /* PRÓXIMA CÁPSULA */

    function atualizarContagem() {

        const bloqueadas = capsulas.filter(
    capsula =>
        capsula.data &&
        estadoCapsula(capsula) === "bloqueada"
);

        bloqueadas.sort(
            (a, b) => a.liberacao - b.liberacao
        );

        const proxima = bloqueadas[0];

        $("proxima-capsula").hidden = !proxima;

        if (proxima) {

            const tempo = tempoRestante(proxima);

            $("nome-proxima-capsula").textContent =
                proxima.titulo;

            $("data-proxima-capsula").textContent =
                formatarData(proxima);

            $("dias-capsula").textContent =
                String(tempo.dias).padStart(2, "0");

            $("horas-capsula").textContent =
                String(tempo.horas).padStart(2, "0");

            $("minutos-capsula").textContent =
                String(tempo.minutos).padStart(2, "0");

            $("segundos-capsula").textContent =
                String(tempo.segundos).padStart(2, "0");

        }

        tela.querySelectorAll(
            "[data-contador-capsula]"
        ).forEach(elemento => {

            const capsula = capsulas.find(
                item => item.id === Number(
                    elemento.dataset.contadorCapsula
                )
            );

            if (capsula) {

                elemento.textContent =
                    textoRestante(capsula);

            }

        });

    }

    /* AVISOS */

    function atualizarAvisos() {

        const disponiveis = capsulas.filter(
            capsula => estadoCapsula(capsula) === "disponivel"
        );

        $("aviso-capsula-disponivel").hidden =
            disponiveis.length === 0;

        $("texto-aviso-capsula").textContent =
            disponiveis.length === 1
                ? "Você tem uma carta disponível para abrir. ♡"
                : `Você tem ${disponiveis.length} cartas esperando por você. ♡`;

    }

    /* CHUVA DE CORAÇÕES */

    function criarCoracoes() {

        if (
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) return;

        const efeitos = $("efeitos-capsulas");

        modal.appendChild(efeitos);

        efeitos.replaceChildren();

        const simbolos = ["♥", "♡", "✧", "✦"];

        const cores = [

            "#f5b6d2",

            "#e7c095",

            "#d5b9ec",

            "#ff83b4"

        ];

        for (let i = 0; i < 35; i++) {

            const particula = document.createElement("span");

            particula.className = "particula-capsula";

            particula.textContent =
                simbolos[i % simbolos.length];

            particula.style.color =
                cores[i % cores.length];

            particula.style.left =
                Math.random() * 100 + "%";

            particula.style.fontSize =
                12 + Math.random() * 22 + "px";

            particula.style.animationDelay =
                Math.random() * .6 + "s";

            particula.style.setProperty(
                "--desvio-capsula",
                (Math.random() * 160 - 80) + "px"
            );

            efeitos.appendChild(particula);

            setTimeout(() => {

                particula.remove();

            }, 4000);

        }

    }

    /* ATUALIZAR FUNCIONALIDADE */

    function atualizarTudo(forcar = false) {

        const assinatura = capsulas.map(
            capsula => estadoCapsula(capsula)
        ).join("|");

        if (
            forcar ||
            assinatura !== assinaturaAnterior
        ) {

            assinaturaAnterior = assinatura;

            renderizarCapsulas();

            atualizarEstatisticas();

            atualizarHistorico();

            atualizarAvisos();

        }

        atualizarContagem();

    }

    /* FECHAR CARTA AO SAIR */

    const observador = new MutationObserver(() => {

        if (tela.classList.contains("ativa")) {

            atualizarTudo(true);

        } else if (modal.open) {

            modal.close();

        }

    });

    observador.observe(tela, {

        attributes: true,

        attributeFilter: ["class"]

    });

    /* ATUALIZAR CONTADORES */

    setInterval(() => {

        if (
            tela.classList.contains("ativa") &&
            !document.hidden
        ) {

            atualizarTudo();

        }

    }, 1000);

    document.addEventListener(
        "visibilitychange", () => {

            if (
                !document.hidden &&
                tela.classList.contains("ativa")
            ) {

                atualizarTudo(true);

            }

        }
    );

    /* INICIALIZAR */

    atualizarTudo(true);

})();
/* NOVAS ABAS — armazenamento independente */
(function(){
 const el=id=>document.getElementById(id), read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}, day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}, shuffle=a=>{for(let i=a.length-1;i>0;i--){const n=Math.floor(Math.random()*(i+1));[a[i],a[n]]=[a[n],a[i]]}return a};
 const frases=['Durma bem, minha princesa. Que amanhã traga novos motivos para sorrir.','Que a paz de Deus abrace seu coração nesta noite.','Mesmo de longe, meu carinho acompanha você.','Descanse, mor. Você não precisa resolver tudo hoje.','Que seus sonhos sejam tão lindos quanto seu sorriso.','Obrigado por fazer parte dos meus dias. Boa noite!','Que amanhã seja um dia leve e cheio de esperança.','Feche os olhos e lembre que você é muito querida.','Que Deus guarde nossa história e nossas famílias.','Boa noite, meu amor. Um abraço apertado em pensamento.'];
 let ni=day()%frases.length;el('noite-frase').textContent=frases[ni];el('noite-outra').onclick=()=>{ni=(ni+1)%frases.length;el('noite-frase').textContent=frases[ni]};const nk='nosso-amor-noites';function noite(){const a=read(nk,[]);el('noite-total').textContent=`${a.length} noites de oração guardadas`;el('noite-oracao').disabled=a.includes(day())}el('noite-oracao').onclick=()=>{const a=read(nk,[]);if(!a.includes(day()))a.push(day());save(nk,a);noite()};noite();const fonte=document.querySelector('#musicas audio source');if(fonte)el('noite-audio').src=fonte.getAttribute('src');
 const ck='nosso-amor-calendario', presentes=['Um abraço em pensamento','Seu sorriso é meu detalhe favorito','Uma oração pela sua felicidade','Um beijo na testa em pensamento','Você merece um dia tranquilo','Obrigado por nossas conversas','Um vale carinho virtual','Que Deus ilumine seus caminhos','Uma lembrança linda: nossas risadas','Você torna os dias comuns especiais','Um coração cheio de gratidão','Um desejo de paz para hoje','Um elogio: adoro seu jeitinho','Um convite para ouvir nossa música','Um lembrete: você é importante','Um abraço para os dias difíceis','Que nossos sonhos cresçam com paciência','Uma dose de alegria','Um desejo de boas notícias','Obrigado por cada pequena lembrança','Um carinho para seu coração','Que nunca falte respeito entre nós','Um sorriso só para você','Uma promessa de ouvir com carinho','Que a fé nos acompanhe','Uma lembrança das nossas fotos','Um desejo de descanso e paz','Que possamos aprender juntos','Um agradecimento por nossa história','Meu presente final: todo meu carinho, hoje e sempre.'];
 function calendario(){let s=read(ck,null);if(!s){s={inicio:day(),abertos:[]};save(ck,s)}const limite=Math.min(30,Math.max(0,day()-s.inicio+1));el('cal-grade').replaceChildren();presentes.forEach((p,i)=>{const b=document.createElement('button');const aberto=s.abertos.includes(i);b.textContent=`${aberto?'💗':i<limite?'🎁':'🔒'} Dia ${i+1}`;b.disabled=!aberto&&i>=limite;b.onclick=()=>{if(i>=limite&&!aberto)return;if(!s.abertos.includes(i))s.abertos.push(i);save(ck,s);calendario();el('cal-presente').hidden=false;el('cal-presente').textContent=`Dia ${i+1} — ${p} ♡`};el('cal-grade').append(b)});el('cal-progresso').textContent=`${s.abertos.length}/30 presentes abertos`;el('cal-barra').value=s.abertos.length;el('cal-espera').textContent=limite===30?'Todos os dias disponíveis!':'O próximo presente chega à meia-noite.'}
 const lk='nosso-amor-livro', capitulos=[['O começo de tudo','07/09/2026 — o dia em que começamos a conversar. Uma data que guardo com carinho.',1],['Nossas conversas','Entre mensagens, brincadeiras e risadas, fomos conhecendo um pouco mais um do outro.',4],['Pequenas lembranças','Cada foto guarda um pedacinho do que vivemos. Até os dias simples merecem ser lembrados.',7],['Arrozvaldo','Nosso pequeno mascote faz parte das nossas lembranças e brincadeiras.',10],['Nossas músicas','Algumas melodias me fazem pensar em você e nos momentos que compartilhamos.',13],['Deus e nós','Que a fé, o respeito e a paciência continuem fazendo parte da nossa história.',19],['Nossos sonhos','Ainda temos muito para descobrir, aprender e construir juntos, no tempo certo.',25],['Continua...','Este livro não termina aqui. Ainda existem muitas páginas esperando por nossas lembranças.',36]];let ls=read(lk,{pagina:0,vistos:[],favoritos:[]});function livro(){ls.pagina=Math.max(0,Math.min(capitulos.length-1,ls.pagina));const [t,txt,f]=capitulos[ls.pagina];if(!ls.vistos.includes(ls.pagina))ls.vistos.push(ls.pagina);save(lk,ls);el('livro-num').textContent=`CAPÍTULO ${ls.pagina+1} DE ${capitulos.length}`;el('livro-titulo').textContent=t;el('livro-texto').textContent=txt;el('livro-foto').src=`./fotos/foto${f}.jpeg`;el('livro-anterior').disabled=ls.pagina===0;el('livro-proximo').disabled=ls.pagina===capitulos.length-1;el('livro-marcar').textContent=ls.favoritos.includes(ls.pagina)?'♥ Capítulo favorito (remover)':'♡ Guardar capítulo favorito';el('livro-progresso').textContent=`${ls.vistos.length}/${capitulos.length} capítulos lidos • ${ls.favoritos.length} favoritos`;const box=el('livro-foto').parentElement;box.classList.remove('virando');void box.offsetWidth;box.classList.add('virando')};el('livro-anterior').onclick=()=>{ls.pagina--;livro()};el('livro-proximo').onclick=()=>{ls.pagina++;livro()};el('livro-marcar').onclick=()=>{ls.favoritos=ls.favoritos.includes(ls.pagina)?ls.favoritos.filter(x=>x!==ls.pagina):[...ls.favoritos,ls.pagina];livro()};
 const area=el('mg-area'), status=el('mg-status'), controls=el('mg-controles'), rk='nosso-amor-mini-games';let timer=null, token=0, game='', level=1, score=0, pos=50, running=false;const names={memoria:'Memória',coracoes:'Caça aos corações',mascote:'Arrozvaldo',chuva:'Chuva de amor'};function records(){const r=read(rk,{});el('mg-recordes').textContent=Object.keys(names).map(k=>`${names[k]}: ${r[k+'-'+el('mg-nivel').value]??'—'}`).join(' • ')}records();el('mg-nivel').onchange=records;
 function stop(){token++;clearInterval(timer);timer=null;running=false;area.hidden=true;controls.hidden=true;area.replaceChildren();area.className=''}function finish(v){const r=read(rk,{}),k=game+'-'+level;if(r[k]==null||(game==='memoria'?v<r[k]:v>r[k]))r[k]=v;save(rk,r);stop();records();status.textContent=`Fim de jogo! ${game==='memoria'?v+' tentativas':v+' pontos'} ♡`}
 function start(g){stop();game=g;level=Number(el('mg-nivel').value);score=0;running=true;area.hidden=false;const own=token;if(g==='memoria'){area.className='mg-memoria';const count=level*2+2, cards=shuffle([...Array.from({length:count},(_,i)=>i+1),...Array.from({length:count},(_,i)=>i+1)]);let first=null,busy=false,matches=0,moves=0;status.textContent='Encontre os pares das nossas fotos.';cards.forEach(n=>{const b=document.createElement('button');b.textContent='♡';b.setAttribute('aria-label','Virar carta');b.onclick=()=>{if(busy||b.disabled||b===first?.b)return;const img=document.createElement('img');img.src=`./fotos/foto${n}.jpeg`;img.alt=`Foto ${n}`;b.replaceChildren(img);if(!first){first={b,n};return}moves++;const a=first;first=null;if(a.n===n){a.b.disabled=b.disabled=true;matches++;if(matches===count){finish(moves);return}}else{busy=true;setTimeout(()=>{if(token!==own)return;a.b.textContent=b.textContent='♡';busy=false},700)}status.textContent=`${matches}/${count} pares • ${moves} tentativas`};area.append(b)});return}
 let end=Date.now()+30000;function time(){return Math.max(0,Math.ceil((end-Date.now())/1000))}if(g==='coracoes'){const b=document.createElement('button');b.className='mg-alvo';b.textContent='💗';b.setAttribute('aria-label','Capturar coração');function move(){b.style.left=(12+Math.random()*76)+'%';b.style.top=(12+Math.random()*76)+'%'}b.onclick=()=>{if(running){score++;move()}};area.append(b);move();timer=setInterval(()=>{if(!time()){finish(score);return}move();status.textContent=`${time()}s • ${score} corações`},1000-level*180);return}
 controls.hidden=false;pos=50;const player=document.createElement('span');player.className='mg-obj';player.textContent=g==='mascote'?'🍚':'🧺';player.style.top='88%';area.append(player);let objects=[],tick=0;function draw(){player.style.left=pos+'%'}draw();el('mg-esq').onclick=()=>{pos=Math.max(8,pos-15);draw()};el('mg-dir').onclick=()=>{pos=Math.min(92,pos+15);draw()};area.onpointerdown=e=>{if(!running||!['mascote','chuva'].includes(game))return;const r=area.getBoundingClientRect();pos=Math.max(8,Math.min(92,(e.clientX-r.left)/r.width*100));draw()};timer=setInterval(()=>{if(!time()){finish(score);return}if(tick++%(10-level*2)===0){const o=document.createElement('span');o.className='mg-obj';o.textContent=g==='mascote'?'☄️':'💗';const x=10+Math.random()*80;area.append(o);objects.push({o,x,y:0})}for(const ob of [...objects]){ob.y+=2+level;ob.o.style.left=ob.x+'%';ob.o.style.top=ob.y+'%';if(ob.y>=84){const hit=Math.abs(ob.x-pos)<13;if(g==='mascote'&&hit){finish(score);return}if((g==='chuva'&&hit)||(g==='mascote'&&!hit))score++;ob.o.remove();objects=objects.filter(x=>x!==ob)}}status.textContent=`${time()}s • ${score} pontos`},65)}
 document.querySelectorAll('[data-jogo]').forEach(b=>b.onclick=()=>start(b.dataset.jogo));el('mg-parar').onclick=()=>{stop();status.textContent='Escolha um jogo!'};
 for(const id of ['mini-games','boa-noite','calendario-amor','livro-amor'])new MutationObserver(()=>{const active=el(id).classList.contains('ativa');if(id==='mini-games'&&!active)stop();if(id==='boa-noite'){if(!active)el('noite-audio').pause();else noite()}if(id==='calendario-amor'&&active)calendario();if(id==='livro-amor'&&active)livro()}).observe(el(id),{attributes:true,attributeFilter:['class']});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stop();status.textContent='Jogo pausado. Escolha novamente.'}else if(!document.hidden&&el('calendario-amor').classList.contains('ativa'))calendario()});setInterval(()=>{if(el('calendario-amor').classList.contains('ativa'))calendario()},60000);
})();

/* =====================================
   ATUALIZAÇÃO AUTOMÁTICA DO NOSSO AMOR
===================================== */

(function iniciarAtualizacaoAutomatica() {

    if (!("serviceWorker" in navigator)) return;

    let atualizando = false;

    let tinhaControlador = Boolean(
        navigator.serviceWorker.controller
    );

    navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {

            if (!tinhaControlador) {
                tinhaControlador = true;
                return;
            }

            if (atualizando) return;

            atualizando = true;

            const aviso = document.createElement("div");

            aviso.style.cssText = `
                position: fixed;
                inset: 0;
                z-index: 999999;
                background: #170c17f5;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 25px;
                text-align: center;
                color: #ffd3e3;
                font-family: Arial, sans-serif;
            `;

            aviso.innerHTML = `
                <div style="
                    width: 100%;
                    max-width: 350px;
                    padding: 35px 20px;
                    border: 1px solid #b48a78;
                    border-radius: 25px;
                    background: #392237;
                ">
                    <div style="font-size: 65px;">💗</div>

                    <p style="
                        color: #e7c095;
                        font-size: 11px;
                        letter-spacing: 3px;
                    ">
                        UMA NOVIDADE PARA VOCÊ
                    </p>

                    <h2>Nosso amor cresceu!</h2>

                    <p style="line-height: 1.8;">
                        Seu cantinho está recebendo
                        novas lembranças e surpresas.
                    </p>

                    <p style="color: #e7c095;">
                        Atualizando automaticamente...
                    </p>

                    <small>
                        Seu progresso será preservado. ♥
                    </small>
                </div>
            `;

            document.body.appendChild(aviso);

            setTimeout(() => {
                window.location.reload();
            }, 1800);

        }
    );

    async function verificarAtualizacao() {

        if (!navigator.onLine || atualizando) return;

        try {

            const registro =
                await navigator.serviceWorker.getRegistration();

            if (registro) {
                await registro.update();
            }

        } catch (erro) {

            console.log(
                "Atualização será verificada novamente.",
                erro
            );

        }

    }

    window.addEventListener(
        "load",
        verificarAtualizacao
    );

    window.addEventListener(
        "online",
        verificarAtualizacao
    );

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.visibilityState === "visible") {
                verificarAtualizacao();
            }

        }
    );

    setInterval(() => {

        if (document.visibilityState === "visible") {
            verificarAtualizacao();
        }

    }, 60000);

})();

/* =========================================
   LIBERAÇÃO CINEMATOGRÁFICA
========================================= */

(function iniciarLiberacaoCinematografica() {

    const CHAVE_CINEMA =
        "nosso-amor-liberacao-cinematografica";

    const tela = document.getElementById(
        "liberacao-cinematografica"
    );

    const particulas = document.getElementById(
        "particulas-liberacao"
    );

    const botao = document.getElementById(
        "entrar-liberacao"
    );

    if (!tela || !particulas || !botao) return;

    let apresentacaoAtiva = false;
    let concluida = false;

    function jaAssistiu() {
        try {
            return localStorage.getItem(
                CHAVE_CINEMA
            ) === "true";
        } catch {
            return false;
        }
    }

    function criarParticulas() {

        particulas.innerHTML = "";

        const simbolos = [
            "♥", "♡", "✦", "✧", "★", "✿"
        ];

        const cores = [
            "#ff82b0",
            "#ffd3e3",
            "#e7c095",
            "#fff0c9",
            "#dca6ef"
        ];

        for (let i = 0; i < 65; i++) {

            const elemento =
                document.createElement("span");

            elemento.className = "cinema-particula";

            elemento.textContent =
                simbolos[
                    Math.floor(
                        Math.random() * simbolos.length
                    )
                ];

            elemento.style.setProperty(
                "--posicao",
                Math.random() * 100 + "%"
            );

            elemento.style.setProperty(
                "--tamanho",
                10 + Math.random() * 22 + "px"
            );

            elemento.style.setProperty(
                "--duracao",
                5 + Math.random() * 8 + "s"
            );

            elemento.style.setProperty(
                "--atraso",
                -Math.random() * 10 + "s"
            );

            elemento.style.setProperty(
                "--desvio",
                Math.random() * 160 - 80 + "px"
            );

            elemento.style.setProperty(
                "--cor",
                cores[
                    Math.floor(
                        Math.random() * cores.length
                    )
                ]
            );

            particulas.appendChild(elemento);
        }
    }

    function mostrarApresentacao() {

        if (
            apresentacaoAtiva ||
            concluida ||
            jaAssistiu()
        ) return;

        apresentacaoAtiva = true;

        criarParticulas();

        tela.hidden = false;

        tela.scrollTop = 0;
    }

    function verificarLiberacao() {

        if (
            apresentacaoAtiva ||
            concluida ||
            jaAssistiu()
        ) return;

        if (
            Date.now() >= DATA_LIBERACAO.getTime()
        ) {
            mostrarApresentacao();
        }
    }

    botao.addEventListener("click", () => {

        if (!apresentacaoAtiva || concluida) return;

        concluida = true;

        botao.disabled = true;

        try {
            localStorage.setItem(
                CHAVE_CINEMA,
                "true"
            );
        } catch {}

        tela.classList.add("encerrando");

        setTimeout(() => {

            tela.hidden = true;

            tela.classList.remove("encerrando");

            particulas.innerHTML = "";

            apresentacaoAtiva = false;

        }, 900);

    });

    verificarLiberacao();

    setInterval(verificarLiberacao, 1000);

    document.addEventListener(
        "visibilitychange",
        () => {
            if (
                document.visibilityState === "visible"
            ) {
                verificarLiberacao();
            }
        }
    );

})();

/* FIM DA LIBERAÇÃO CINEMATOGRÁFICA */


/* =========================================
   TELA DE ABERTURA PERSONALIZADA
========================================= */

(function iniciarTelaAbertura() {

    const abertura = document.getElementById(
        "abertura-app"
    );

    const particulas = document.getElementById(
        "particulas-abertura"
    );

    const cinema = document.getElementById(
        "liberacao-cinematografica"
    );

    if (!abertura || !particulas) return;

    const DURACAO_ABERTURA = 2500;

    function criarParticulasAbertura() {

        particulas.innerHTML = "";

        const simbolos = [
            "✦", "✧", "★", "♡", "♥", "·"
        ];

        const cores = [
            "#e7c095",
            "#ffe2b4",
            "#ffb6d3",
            "#dca6ef",
            "#fff0d4"
        ];

        for (let i = 0; i < 45; i++) {

            const estrela =
                document.createElement("span");

            estrela.className = "abertura-particula";

            estrela.textContent = simbolos[
                Math.floor(
                    Math.random() * simbolos.length
                )
            ];

            estrela.style.setProperty(
                "--x",
                Math.random() * 100 + "%"
            );

            estrela.style.setProperty(
                "--y",
                Math.random() * 100 + "%"
            );

            estrela.style.setProperty(
                "--tamanho",
                6 + Math.random() * 14 + "px"
            );

            estrela.style.setProperty(
                "--duracao",
                2 + Math.random() * 3 + "s"
            );

            estrela.style.setProperty(
                "--atraso",
                -Math.random() * 4 + "s"
            );

            estrela.style.setProperty(
                "--cor",
                cores[
                    Math.floor(
                        Math.random() * cores.length
                    )
                ]
            );

            particulas.appendChild(estrela);
        }
    }

    function encerrarAbertura() {

        abertura.classList.add("encerrando");

        setTimeout(() => {

            abertura.hidden = true;

            abertura.classList.remove("encerrando");

            particulas.innerHTML = "";

        }, 600);
    }

   function mostrarAbertura() {

    // Verificar a preferência da tela de abertura.

    try {

        const config = JSON.parse(
            localStorage.getItem(
                "nosso-amor-configuracoes"
            )
        );

        if (config && config.abertura === false) {
            return;
        }

    } catch {}

    // A apresentação cinematográfica tem prioridade.

    if (cinema && !cinema.hidden) return;

    criarParticulasAbertura();

    abertura.hidden = false;

    setTimeout(
        encerrarAbertura,
        DURACAO_ABERTURA
    );
}

    mostrarAbertura();

})();

/* FIM DA TELA DE ABERTURA PERSONALIZADA */


/* =========================================
   CENTRAL DE CONFIGURAÇÕES
========================================= */

(function iniciarConfiguracoes() {

    const CHAVE_CONFIG =
        "nosso-amor-configuracoes";

    const PADRAO = {
        tema: "vinho",
        animacoes: true,
        abertura: true,
        sons: false,
        notificacoes: true
    };

    const tela = document.getElementById(
        "configuracoes"
    );

    if (!tela) return;

    let preferencias = { ...PADRAO };

    /* CARREGAR PREFERÊNCIAS */

    try {

        const salvo = JSON.parse(
            localStorage.getItem(CHAVE_CONFIG)
        );

        if (salvo && typeof salvo === "object") {

            preferencias = {
                ...PADRAO,
                ...salvo
            };

        }

    } catch {}

    const temasPermitidos = [
        "vinho",
        "rosa",
        "lilas",
        "noturno"
    ];

    if (!temasPermitidos.includes(preferencias.tema)) {
        preferencias.tema = "vinho";
    }

    const controles = {

        animacoes: document.getElementById(
            "config-animacoes"
        ),

        abertura: document.getElementById(
            "config-abertura"
        ),

        sons: document.getElementById(
            "config-sons"
        ),

        notificacoes: document.getElementById(
            "config-notificacoes"
        )

    };

    const botoesTema = tela.querySelectorAll(
        "[data-tema]"
    );

    const botaoAtualizar = document.getElementById(
        "config-verificar-atualizacao"
    );

    const statusAtualizacao = document.getElementById(
        "config-status-atualizacao"
    );

    const botaoRestaurar = document.getElementById(
        "config-restaurar"
    );

    /* SALVAR PREFERÊNCIAS */

    function salvarConfiguracoes() {

        try {

            localStorage.setItem(
                CHAVE_CONFIG,
                JSON.stringify(preferencias)
            );

        } catch {}

    }

    /* APLICAR PREFERÊNCIAS */

    function aplicarConfiguracoes() {

        document.body.dataset.temaApp =
            preferencias.tema;

        document.body.classList.toggle(
            "config-sem-animacoes",
            !preferencias.animacoes
        );

        botoesTema.forEach(botao => {

            const selecionado =
                botao.dataset.tema === preferencias.tema;

            botao.classList.toggle(
                "selecionado",
                selecionado
            );

            botao.setAttribute(
                "aria-pressed",
                String(selecionado)
            );

        });

        Object.entries(controles).forEach(
            ([nome, controle]) => {

                if (controle) {

                    controle.checked =
                        Boolean(preferencias[nome]);

                }

            }
        );

        document.dispatchEvent(
            new CustomEvent(
                "nosso-amor-config-alterada",
                {
                    detail: { ...preferencias }
                }
            )
        );

    }

    /* CONSULTAR PREFERÊNCIAS */

    window.configNossoAmor = function () {

        return { ...preferencias };

    };

    /* SELECIONAR TEMA */

    botoesTema.forEach(botao => {

        botao.addEventListener("click", () => {

            const tema = botao.dataset.tema;

            if (!temasPermitidos.includes(tema)) {
                return;
            }

            preferencias.tema = tema;

            salvarConfiguracoes();

            aplicarConfiguracoes();

        });

    });

    /* INTERRUPTORES */

    Object.entries(controles).forEach(
        ([nome, controle]) => {

            if (!controle) return;

            controle.addEventListener(
                "change",
                () => {

                    preferencias[nome] =
                        controle.checked;

                    salvarConfiguracoes();

                    aplicarConfiguracoes();

                }
            );

        }
    );

    /* VERIFICAR ATUALIZAÇÕES */

    function mostrarStatus(mensagem) {

        if (!statusAtualizacao) return;

        statusAtualizacao.hidden = false;

        statusAtualizacao.textContent = mensagem;

    }

    if (botaoAtualizar) {

        botaoAtualizar.addEventListener(
            "click",
            async () => {

                if (!navigator.onLine) {

                    mostrarStatus(
                        "Você está sem internet. " +
                        "Tente novamente quando estiver conectada. ♡"
                    );

                    return;

                }

                if (!("serviceWorker" in navigator)) {

                    mostrarStatus(
                        "A verificação de atualizações " +
                        "não está disponível neste navegador."
                    );

                    return;

                }

                botaoAtualizar.disabled = true;

                mostrarStatus(
                    "Procurando novidades para nosso cantinho... ♡"
                );

                try {

                    const registro =
                        await navigator.serviceWorker
                            .getRegistration();

                    if (!registro) {

                        mostrarStatus(
                            "O sistema de atualização " +
                            "ainda não está disponível."
                        );

                        return;

                    }

                    await registro.update();

                    if (
                        registro.installing ||
                        registro.waiting
                    ) {

                        mostrarStatus(
                            "Encontramos uma novidade! " +
                            "Preparando a atualização... ♥"
                        );

                    } else {

                        mostrarStatus(
                            "Verificação concluída. " +
                            "Nenhuma atualização pendente. ♡"
                        );

                    }

                } catch {

                    mostrarStatus(
                        "Não foi possível verificar agora. " +
                        "Tente novamente mais tarde."
                    );

                } finally {

                    botaoAtualizar.disabled = false;

                }

            }
        );

    }

    /* RESTAURAR CONFIGURAÇÕES */

    if (botaoRestaurar) {

        botaoRestaurar.addEventListener(
            "click",
            () => {

                const confirmar = window.confirm(
                    "Deseja restaurar as configurações padrão?\n\n" +
                    "Suas lembranças e seu progresso " +
                    "não serão apagados."
                );

                if (!confirmar) return;

                preferencias = { ...PADRAO };

                salvarConfiguracoes();

                aplicarConfiguracoes();

                if (statusAtualizacao) {

                    statusAtualizacao.hidden = true;

                }

            }
        );

    }

    aplicarConfiguracoes();

})();

/* FIM DA CENTRAL DE CONFIGURAÇÕES */


/* =========================================
   EFEITOS SONOROS DO NOSSO AMOR
========================================= */

(function iniciarEfeitosSonoros() {

    let contextoAudio = null;

    function sonsAtivados() {

        if (
            typeof window.configNossoAmor === "function"
        ) {
            return window.configNossoAmor().sons === true;
        }

        return false;
    }

    function tocarSom(tipo = "toque") {

        if (!sonsAtivados()) return;

        try {

            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;

            if (!AudioContext) return;

            if (!contextoAudio) {

                contextoAudio = new AudioContext();

            }

            if (contextoAudio.state === "suspended") {

                contextoAudio.resume().catch(() => {});

            }

            const melodias = {

                toque: [660],

                selecao: [523.25, 659.25],

                sucesso: [
                    523.25,
                    659.25,
                    783.99,
                    1046.50
                ],

                carinho: [
                    659.25,
                    783.99,
                    987.77
                ]

            };

            const notas =
                melodias[tipo] || melodias.toque;

            const agora = contextoAudio.currentTime;

            notas.forEach((frequencia, indice) => {

                const oscilador =
                    contextoAudio.createOscillator();

                const volume =
                    contextoAudio.createGain();

                const inicio =
                    agora + indice * .10;

                oscilador.type = "sine";

                oscilador.frequency.setValueAtTime(
                    frequencia,
                    inicio
                );

                volume.gain.setValueAtTime(
                    .001,
                    inicio
                );

                volume.gain.exponentialRampToValueAtTime(
                    .045,
                    inicio + .015
                );

                volume.gain.exponentialRampToValueAtTime(
                    .001,
                    inicio + .15
                );

                oscilador.connect(volume);

                volume.connect(
                    contextoAudio.destination
                );

                oscilador.start(inicio);

                oscilador.stop(inicio + .16);

                oscilador.onended = () => {

                    oscilador.disconnect();

                    volume.disconnect();

                };

            });

        } catch {}

    }

    /* DISPONIBILIZAR SONS PARA OUTRAS FUNCIONALIDADES */

    window.tocarSomNossoAmor = tocarSom;

    /* SOM DOS BOTÕES */

    document.addEventListener("click", evento => {

        const botao = evento.target.closest(
            "button"
        );

        if (!botao || botao.disabled) return;

        // A liberação cinematográfica permanece silenciosa.

        if (
            botao.closest(
                "#liberacao-cinematografica"
            )
        ) return;

        if (botao.matches(".config-tema")) {

            tocarSom("selecao");

        } else {

            tocarSom("toque");

        }

    });

    /* SOM AO ATIVAR OS EFEITOS SONOROS */

    const controle = document.getElementById(
        "config-sons"
    );

    if (controle) {

        controle.addEventListener("change", () => {

            if (controle.checked) {

                tocarSom("sucesso");

            }

        });

    }

})();

/* FIM DOS EFEITOS SONOROS */


/* =========================================
   PREFERÊNCIAS DE NOTIFICAÇÕES
========================================= */

window.notificacoesNossoAmorAtivas = function () {

    if (
        typeof window.configNossoAmor === "function"
    ) {

        return window.configNossoAmor()
            .notificacoes === true;

    }

    return true;

};

/* FIM DAS PREFERÊNCIAS DE NOTIFICAÇÕES */

/* =========================================
   SISTEMA DE NOTIFICAÇÕES DE AMOR
========================================= */

(function iniciarNotificacoesAmor() {

    const CHAVE_NOTIFICACOES =
        "nosso-amor-notificacoes";

    const tela = document.getElementById(
        "notificacoes"
    );

    if (!tela) return;

    const lista = document.getElementById(
        "lista-notificacoes"
    );

    const contador = document.getElementById(
        "contador-notificacoes"
    );

    const total = document.getElementById(
        "total-notificacoes"
    );

    const naoLidas = document.getElementById(
        "nao-lidas-notificacoes"
    );

    const lidas = document.getElementById(
        "lidas-notificacoes"
    );

    const vazio = document.getElementById(
        "notificacoes-vazias"
    );

    const avisoDesativadas = document.getElementById(
        "aviso-notificacoes-desativadas"
    );

    const marcarTodas = document.getElementById(
        "marcar-todas-notificacoes"
    );

    const avisoFlutuante = document.getElementById(
        "aviso-flutuante-notificacao"
    );

    const iconeAviso = document.getElementById(
        "icone-aviso-notificacao"
    );

    const tituloAviso = document.getElementById(
        "titulo-aviso-notificacao"
    );

    const textoAviso = document.getElementById(
        "texto-aviso-notificacao"
    );

    const fecharAviso = document.getElementById(
        "fechar-aviso-notificacao"
    );

    const filtros = tela.querySelectorAll(
        "[data-filtro-notificacao]"
    );

    let notificacoes = [];

    let filtroAtual = "todas";

    let temporizadorAviso = null;

    /* CARREGAR HISTÓRICO */

    try {

        const salvo = JSON.parse(
            localStorage.getItem(
                CHAVE_NOTIFICACOES
            )
        );

        if (Array.isArray(salvo)) {

            notificacoes = salvo.filter(
                item => item && item.id && item.data
            );

        }

    } catch {}

    /* VERIFICAR PREFERÊNCIAS */

    function notificacoesAtivas() {

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function"
        ) {

            return window
                .notificacoesNossoAmorAtivas();

        }

        return true;

    }

    /* VERIFICAR BLOQUEIO DO APLICATIVO */

    function aplicativoBloqueado() {

        return (
            document.body.classList.contains(
                "app-bloqueado"
            ) ||
            Date.now() < DATA_LIBERACAO.getTime()
        );

    }

    /* SALVAR HISTÓRICO */

    function salvarNotificacoes() {

        try {

            localStorage.setItem(
                CHAVE_NOTIFICACOES,
                JSON.stringify(notificacoes)
            );

        } catch {}

    }

    /* FORMATAR DATA */

    function formatarData(data) {

        const momento = new Date(data);

        const agora = new Date();

        const horario = momento.toLocaleTimeString(
            "pt-BR",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

        if (
            momento.toDateString() ===
            agora.toDateString()
        ) {

            return "Hoje, " + horario;

        }

        const ontem = new Date();

        ontem.setDate(ontem.getDate() - 1);

        if (
            momento.toDateString() ===
            ontem.toDateString()
        ) {

            return "Ontem, " + horario;

        }

        return momento.toLocaleDateString(
            "pt-BR"
        ) + " às " + horario;

    }

    /* ATUALIZAR ESTATÍSTICAS */

    function atualizarEstatisticas() {

        const quantidadeNaoLidas =
            notificacoes.filter(
                item => !item.lida
            ).length;

        const quantidadeLidas =
            notificacoes.length -
            quantidadeNaoLidas;

        total.textContent =
            notificacoes.length;

        naoLidas.textContent =
            quantidadeNaoLidas;

        lidas.textContent =
            quantidadeLidas;

        contador.textContent =
            quantidadeNaoLidas > 99
                ? "99+"
                : quantidadeNaoLidas;

        contador.hidden =
            quantidadeNaoLidas === 0;

        marcarTodas.disabled =
            quantidadeNaoLidas === 0;

        avisoDesativadas.hidden =
            notificacoesAtivas();

    }

    /* FECHAR AVISO FLUTUANTE */

    function fecharAvisoFlutuante() {

        clearTimeout(temporizadorAviso);

        avisoFlutuante.hidden = true;

    }

    /* MOSTRAR AVISO FLUTUANTE */

    function mostrarAvisoFlutuante(notificacao) {

        if (!notificacoesAtivas()) return;

        if (aplicativoBloqueado()) return;

        if (document.hidden) return;

        const abertura = document.getElementById(
            "abertura-app"
        );

        const cinema = document.getElementById(
            "liberacao-cinematografica"
        );

        if (abertura && !abertura.hidden) return;

        if (cinema && !cinema.hidden) return;

        clearTimeout(temporizadorAviso);

        iconeAviso.textContent =
            notificacao.icone;

        tituloAviso.textContent =
            notificacao.titulo;

        textoAviso.textContent =
            notificacao.mensagem;

        avisoFlutuante.hidden = false;

        temporizadorAviso = setTimeout(
            fecharAvisoFlutuante,
            6500
        );

    }

    fecharAviso.addEventListener(
        "click",
        fecharAvisoFlutuante
    );

    /* MARCAR NOTIFICAÇÃO COMO LIDA */

    function marcarComoLida(id) {

        const notificacao =
            notificacoes.find(
                item => item.id === id
            );

        if (!notificacao) return;

        if (notificacao.lida) return;

        notificacao.lida = true;

        salvarNotificacoes();

        renderizarNotificacoes();

    }

    /* CRIAR CARTÃO */

    function criarCard(notificacao) {

        const card =
            document.createElement("button");

        card.type = "button";

        card.className =
            "card-notificacao " +
            (
                notificacao.lida
                    ? "lida"
                    : "nao-lida"
            );

        card.setAttribute(
            "aria-label",
            notificacao.titulo +
            (
                notificacao.lida
                    ? ", lida"
                    : ", não lida"
            )
        );

        const icone =
            document.createElement("span");

        icone.className =
            "icone-notificacao";

        icone.textContent =
            notificacao.icone;

        const conteudo =
            document.createElement("span");

        conteudo.className =
            "conteudo-notificacao";

        const titulo =
            document.createElement("span");

        titulo.style.display = "block";

        titulo.style.fontWeight = "bold";

        titulo.style.fontSize = "14px";

        titulo.style.marginBottom = "7px";

        titulo.style.paddingRight = "12px";

        titulo.textContent =
            notificacao.titulo;

        const mensagem =
            document.createElement("span");

        mensagem.style.display = "block";

        mensagem.style.fontSize = "12px";

        mensagem.style.lineHeight = "1.8";

        mensagem.style.marginBottom = "10px";

        mensagem.style.color =
            "var(--notif-texto)";

        mensagem.style.overflowWrap = "anywhere";

        mensagem.textContent =
            notificacao.mensagem;

        const data =
            document.createElement("time");

        data.dateTime =
            notificacao.data;

        data.textContent =
            formatarData(notificacao.data);

        const ponto =
            document.createElement("span");

        ponto.className =
            "ponto-notificacao";

        ponto.setAttribute(
            "aria-hidden",
            "true"
        );

        conteudo.append(
            titulo,
            mensagem,
            data
        );

        card.append(
            icone,
            conteudo,
            ponto
        );

        card.addEventListener("click", () => {

            marcarComoLida(notificacao.id);

        });

        return card;

    }

    /* RENDERIZAR LISTA */

    function renderizarNotificacoes() {

        let resultado = [...notificacoes];

        if (filtroAtual === "nao-lidas") {

            resultado = resultado.filter(
                item => !item.lida
            );

        }

        if (filtroAtual === "lidas") {

            resultado = resultado.filter(
                item => item.lida
            );

        }

        resultado.sort(
            (a, b) =>
                new Date(b.data) -
                new Date(a.data)
        );

        lista.innerHTML = "";

        resultado.forEach(notificacao => {

            lista.appendChild(
                criarCard(notificacao)
            );

        });

        vazio.hidden =
            resultado.length > 0;

        atualizarEstatisticas();

    }

    /* ADICIONAR NOVA NOTIFICAÇÃO */

    function adicionarNotificacao(dados) {

        if (!notificacoesAtivas()) return false;

        if (aplicativoBloqueado()) return false;

        if (
            !dados ||
            !dados.id ||
            !dados.titulo ||
            !dados.mensagem
        ) {

            return false;

        }

        const jaExiste = notificacoes.some(
            item => item.id === dados.id
        );

        if (jaExiste) return false;

        const notificacao = {

            id: dados.id,

            titulo: dados.titulo,

            mensagem: dados.mensagem,

            icone: dados.icone || "💌",

            tipo: dados.tipo || "amor",

            data: new Date().toISOString(),

            lida: false

        };

        notificacoes.unshift(notificacao);

        salvarNotificacoes();

        renderizarNotificacoes();

        if (dados.aviso !== false) {

            mostrarAvisoFlutuante(
                notificacao
            );

        }

        return true;

    }

    /* DISPONIBILIZAR PARA OUTRAS FUNCIONALIDADES */

    window.adicionarNotificacaoAmor =
        adicionarNotificacao;

    window.notificacaoAmorExiste = function (id) {

        return notificacoes.some(
            item => item.id === id
        );

    };

    /* FILTROS */

    filtros.forEach(botao => {

        botao.addEventListener("click", () => {

            filtroAtual =
                botao.dataset.filtroNotificacao;

            filtros.forEach(item => {

                const selecionado =
                    item === botao;

                item.classList.toggle(
                    "selecionado",
                    selecionado
                );

                item.setAttribute(
                    "aria-pressed",
                    String(selecionado)
                );

            });

            renderizarNotificacoes();

        });

    });

    /* MARCAR TODAS COMO LIDAS */

    marcarTodas.addEventListener("click", () => {

        notificacoes.forEach(notificacao => {

            notificacao.lida = true;

        });

        salvarNotificacoes();

        renderizarNotificacoes();

    });

    /* INTEGRAÇÃO COM CONFIGURAÇÕES */

    document.addEventListener(
        "nosso-amor-config-alterada",
        () => {

            if (!notificacoesAtivas()) {

                fecharAvisoFlutuante();

            }

            atualizarEstatisticas();

        }
    );

    /* ATUALIZAR AO ABRIR A CENTRAL */

    const observador = new MutationObserver(
        () => {

            if (
                tela.classList.contains("ativa")
            ) {

                renderizarNotificacoes();

            }

        }
    );

    observador.observe(tela, {

        attributes: true,

        attributeFilter: ["class"]

    });

    /* ATUALIZAR AO RETORNAR AO APLICATIVO */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                renderizarNotificacoes();

            }

        }
    );

    renderizarNotificacoes();

})();

/* FIM DO SISTEMA DE NOTIFICAÇÕES DE AMOR */

/* =========================================
   MENSAGENS ROMÂNTICAS AUTOMÁTICAS
========================================= */

(function iniciarMensagensAutomaticas() {

    const mensagens = {

        bomDia: [

            "Bom dia, minha princesa! Que Deus abençoe cada segundo do seu dia.",

            "Acordei pensando em você, como acontece todos os dias. Te amo!",

            "Que seu dia seja tão lindo quanto o seu sorriso.",

            "Mais um dia para agradecer a Deus por ter colocado você na minha vida.",

            "Bom dia, mor! Nunca esqueça o quanto você é especial para mim.",

            "Se eu pudesse, começaria todas as manhãs abraçadinho com você.",

            "Que hoje você encontre mil motivos para sorrir.",

            "Meu primeiro pensamento do dia sempre encontra você.",

            "Que Deus cuide de você em cada pequeno detalhe de hoje.",

            "Bom dia para a dona do meu coração e dos meus melhores sonhos.",

            "Hoje é mais uma oportunidade de construir nosso futuro juntos.",

            "Espero que seu dia seja leve, tranquilo e cheio de coisas boas.",

            "Você é a parte mais bonita dos meus pensamentos.",

            "Acorda, minha princesa! Tem alguém aqui que te ama infinitamente.",

            "Que nosso amor seja seu primeiro sorriso de hoje."

        ],

        boaTarde: [

            "Boa tarde, meu amor! Já te lembrei hoje que você é maravilhosa?",

            "No meio da correria do dia, meu pensamento sempre volta para você.",

            "Passando para deixar um beijinho e dizer que estou com saudade.",

            "Espero que sua tarde esteja sendo linda, minha princesa.",

            "Se o dia estiver difícil, lembre-se de que estamos juntos.",

            "Queria poder aparecer aí agora e te dar um abraço apertado.",

            "Você transforma até os meus dias mais comuns em dias especiais.",

            "Boa tarde, mor! Beba água e cuide direitinho de você.",

            "Que Deus continue iluminando cada passo seu nesta tarde.",

            "Meu lugar favorito continua sendo pertinho de você.",

            "Não importa o quanto meu dia esteja ocupado, sempre tenho tempo para te amar.",

            "Só queria dizer que tenho muito orgulho de você.",

            "Que sua tarde seja cheia de paz, carinho e sorrisos.",

            "Estou contando os minutos para poder ficar pertinho de você.",

            "Um pedacinho do meu coração veio aqui fazer companhia para você."

        ],

        boaNoite: [

            "Boa noite, minha princesa! Que Deus proteja seu sono e seus sonhos.",

            "Durma bem, meu amor. Amanhã vou continuar te amando ainda mais.",

            "Queria estar aí para te abraçar até você pegar no sono.",

            "Que todos os seus sonhos sejam tão lindos quanto nosso futuro.",

            "Descanse, mor. Você merece uma noite tranquila e cheia de paz.",

            "Meu último pensamento antes de dormir sempre será você.",

            "Agradeço a Deus por mais um dia tendo você na minha vida.",

            "Boa noite para a menina com quem quero dividir todas as minhas manhãs.",

            "Feche os olhinhos e imagine meu abraço envolvendo você.",

            "Que os anjos cuidem de você enquanto estiver dormindo.",

            "Um dia ainda vamos desejar boa noite um ao outro na nossa própria casa.",

            "Durma sabendo que existe alguém que ama cada detalhe seu.",

            "Que nossa história continue sendo abençoada por Deus.",

            "Boa noite, meu pequeno infinito. Sonhe com a gente.",

            "Até amanhã, amor da minha vida. Deus, você e eu. Hoje e sempre."

        ],

        carinho: [

            "Notificação importante: você é o amor da minha vida!",

            "Alerta de saudade! Estou precisando urgentemente de um abraço seu.",

            "Entre tantas pessoas no mundo, meu coração escolheu você.",

            "Te amo disgraça! ❤️",

            "Você é uma das respostas mais bonitas das minhas orações.",

            "Nunca vou me cansar de admirar seus olhos.",

            "Ainda quero realizar cada um dos nossos sonhos ao seu lado.",

            "Se pudesse escolher novamente, escolheria você todas as vezes.",

            "Meu sonho favorito é construir uma família com você.",

            "Você merece todo o carinho e amor que existe neste mundo.",

            "Seu sorriso é capaz de melhorar qualquer dia meu.",

            "Um lembrete: você nunca precisa enfrentar tudo sozinha.",

            "Até o Arrozvaldo sabe que somos feitos um para o outro.",

            "Quero viver os dias simples e os dias extraordinários com você.",

            "Não existe futuro que eu queira mais do que aquele que construiremos juntos."

        ]

    };

    /* DATA LOCAL */

    function obterDataHoje() {

        const agora = new Date();

        const ano = agora.getFullYear();

        const mes = String(
            agora.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            agora.getDate()
        ).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;

    }

    /* ESCOLHER MENSAGEM */

    function escolherMensagem(lista) {

        const indice = Math.floor(
            Math.random() * lista.length
        );

        return lista[indice];

    }

    /* VERIFICAR SE PODE ENVIAR */

 function podeEnviar() {

    if (document.hidden) return false;

    const menu = document.getElementById("menu-principal");

    if (!menu || !menu.classList.contains("ativa")) {
        return false;
    }

        if (
            typeof window.adicionarNotificacaoAmor
            !== "function"
        ) {

            return false;

        }

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function" &&
            !window.notificacoesNossoAmorAtivas()
        ) {

            return false;

        }

        if (
            Date.now() < DATA_LIBERACAO.getTime()
        ) {

            return false;

        }

        if (
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) {

            return false;

        }

        const abertura = document.getElementById(
            "abertura-app"
        );

        const cinema = document.getElementById(
            "liberacao-cinematografica"
        );

        if (abertura && !abertura.hidden) {

            return false;

        }

        if (cinema && !cinema.hidden) {

            return false;

        }

        return true;

    }

    /* ENVIAR MENSAGEM */

    function enviarMensagem(
        categoria,
        titulo,
        icone
    ) {

        const id =
            categoria + "-" + obterDataHoje();

        if (
            typeof window.notificacaoAmorExiste
            === "function" &&
            window.notificacaoAmorExiste(id)
        ) {

            return false;

        }

        return window.adicionarNotificacaoAmor({

            id: id,

            titulo: titulo,

            mensagem: escolherMensagem(
                mensagens[categoria]
            ),

            icone: icone,

            tipo: categoria

        });

    }

    /* VERIFICAR HORÁRIO */

    function verificarMensagens() {

        if (!podeEnviar()) return;

        const agora = new Date();

        const hora = agora.getHours();

        /* BOM DIA */

        if (hora >= 6 && hora < 12) {

            if (enviarMensagem(
                "bomDia",
                "Bom dia, minha princesa!",
                "☀️"
            )) return;

        }

        /* BOA TARDE */

        if (hora >= 12 && hora < 18) {

            if (enviarMensagem(
                "boaTarde",
                "Boa tarde, meu amor!",
                "🌷"
            )) return;

        }

        /* BOA NOITE */

        if (hora >= 18 && hora < 24) {

            if (enviarMensagem(
                "boaNoite",
                "Boa noite, minha princesa!",
                "🌙"
            )) return;

        }

        /* CARINHO SURPRESA */

        if (hora >= 10 && hora < 23) {

            enviarMensagem(
                "carinho",
                "Um carinho especial para você",
                "💌"
            );

        }

    }

    /* VERIFICAR AO INICIAR */

   window.verificarMensagensAmor = verificarMensagens;

setTimeout(
    verificarMensagens,
    3000
);
    /* VERIFICAR A CADA MINUTO */

    setInterval(
        verificarMensagens,
        60000
    );

    /* VERIFICAR AO VOLTAR PARA O APP */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                verificarMensagens();

            }

        }
    );

    /* VERIFICAR AO ATIVAR NOTIFICAÇÕES */

    document.addEventListener(
        "nosso-amor-config-alterada",
        verificarMensagens
    );

})();

/* FIM DAS MENSAGENS ROMÂNTICAS AUTOMÁTICAS */


/* =========================================
   NOTIFICAÇÕES DO POTE DE AMOR DIÁRIO
========================================= */

(function iniciarNotificacoesPote() {

    const CHAVE_POTE =
        "nosso-amor-pote-diario";

    function obterDataHoje() {

        const agora = new Date();

        const ano = agora.getFullYear();

        const mes = String(
            agora.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            agora.getDate()
        ).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;

    }

    function verificarPote() {

        if (document.hidden) return;

        const menu = document.getElementById(
            "menu-principal"
        );

        if (
            !menu ||
            !menu.classList.contains("ativa")
        ) return;

        if (
            typeof window.adicionarNotificacaoAmor
            !== "function"
        ) return;

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function" &&
            !window.notificacoesNossoAmorAtivas()
        ) return;

        if (
            Date.now() < DATA_LIBERACAO.getTime()
        ) return;

        if (
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) return;

        const hora = new Date().getHours();

        if (hora < 9 || hora >= 22) return;

        let descobertas;

        try {

            descobertas = JSON.parse(
                localStorage.getItem(
                    CHAVE_POTE
                ) || "[]"
            );

        } catch {

            return;

        }

        if (!Array.isArray(descobertas)) return;

        if (descobertas.length >= 365) return;

        const hoje = obterDataHoje();

        const jaAbriuHoje = descobertas.some(
            item => item && item.data === hoje
        );

        if (jaAbriuHoje) return;

        const mensagens = [

            "Minha princesa, tem um papelzinho cheio de amor esperando por você hoje! ♡",

            "Já descobriu o carinho que guardei para você hoje?",

            "Seu pote de amor tem mais um pedacinho do meu coração esperando por você.",

            "Que tal deixar seu dia mais bonito com uma mensagem especial minha?",

            "Mor, não esquece de buscar sua dose diária de amor!",

            "Um novo papelzinho, um novo sorriso e o mesmo amor de sempre.",

            "Tem uma surpresa pequenininha, mas cheia de sentimentos, esperando por você.",

            "Seu papelzinho de hoje está esperando para te lembrar do quanto eu te amo."

        ];

        const mensagem = mensagens[
            Math.floor(
                Math.random() * mensagens.length
            )
        ];

        window.adicionarNotificacaoAmor({

            id: "pote-diario-" + hoje,

            titulo: "Seu papelzinho de hoje!",

            mensagem: mensagem,

            icone: "💌",

            tipo: "pote"

        });

    }

    /* VERIFICAR AO INICIAR */

    setTimeout(
        verificarPote,
        20000
    );

    /* VERIFICAR A CADA MINUTO */

    setInterval(
        verificarPote,
        60000
    );

    /* VERIFICAR AO RETORNAR */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                verificarPote();

            }

        }
    );

})();

/* FIM DAS NOTIFICAÇÕES DO POTE DE AMOR */

/* =========================================
   NOTIFICAÇÕES DAS CÁPSULAS DO TEMPO
========================================= */

(function iniciarNotificacoesCapsulas() {

    function verificarCapsulas() {

        if (document.hidden) return;

        const menu = document.getElementById(
            "menu-principal"
        );

        if (
            !menu ||
            !menu.classList.contains("ativa")
        ) return;

        if (
            Date.now() < DATA_LIBERACAO.getTime()
        ) return;

        if (
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) return;

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function" &&
            !window.notificacoesNossoAmorAtivas()
        ) return;

        if (
            typeof window.adicionarNotificacaoAmor
            !== "function"
        ) return;

        if (
            typeof window.capsulasDisponiveisNossoAmor
            !== "function"
        ) return;

        const disponiveis =
            window.capsulasDisponiveisNossoAmor();

        for (const capsula of disponiveis) {

            const enviada =
                window.adicionarNotificacaoAmor({

                    id: "capsula-liberada-" + capsula.id,

                    titulo: "Uma cápsula foi liberada!",

                    mensagem:
                        "Minha princesa, a cápsula \"" +
                        capsula.titulo +
                        "\" está esperando por você. Chegou a hora de descobrir mais um pedacinho do nosso amor! ♡",

                    icone: "⏳",

                    tipo: "capsula"

                });

            if (enviada) break;

        }

    }

    /* VERIFICAR AO INICIAR */

    setTimeout(
        verificarCapsulas,
        25000
    );

    /* VERIFICAR A CADA MINUTO */

    setInterval(
        verificarCapsulas,
        60000
    );

    /* VERIFICAR AO RETORNAR */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                verificarCapsulas();

            }

        }
    );

})();

/* FIM DAS NOTIFICAÇÕES DAS CÁPSULAS */


/* =========================================
   NOTIFICAÇÕES DAS CONQUISTAS
========================================= */

(function iniciarNotificacoesConquistas() {

    const CHAVE_CONQUISTAS =
        "nosso-amor-conquistas";

    const titulos = {

        "primeira-cartinha": "Primeira cartinha",
        "todas-cartinhas": "Todas as cartinhas",
        "primeiro-motivo": "Primeiro motivo",
        "dez-motivos": "10 motivos descobertos",
        "cinquenta-motivos": "50 motivos descobertos",
        "cem-motivos": "100 motivos descobertos",
        "primeira-estrela": "Primeira estrela",
        "todas-estrelas": "Universo completo",
        "primeiro-cupom": "Primeiro cupom",
        "dez-cupons": "10 cupons resgatados",
        "quiz-dez": "10 acertos no quiz",
        "quiz-perfeito": "Quiz perfeito",
        "primeiro-sonho": "Primeiro sonho realizado",
        "todos-sonhos": "Todos os sonhos realizados",
        "primeiro-papel": "Primeiro papelzinho",
        "sete-papeis": "7 papelzinhos de amor",
        "primeiro-cuidado": "Primeiro cuidado com Arrozvaldo",
        "cinquenta-carinhos": "50 carinhos no Arrozvaldo",
        "mascote-lendario": "Mascote lendário",
        "amor-lendario": "Amor lendário"

    };

    function verificarConquistas() {

        if (document.hidden) return;

        const menu = document.getElementById(
            "menu-principal"
        );

        if (
            !menu ||
            !menu.classList.contains("ativa")
        ) return;

        if (
            Date.now() < DATA_LIBERACAO.getTime()
        ) return;

        if (
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) return;

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function" &&
            !window.notificacoesNossoAmorAtivas()
        ) return;

        if (
            typeof window.adicionarNotificacaoAmor
            !== "function"
        ) return;

        let conquistas;

        try {

            conquistas = JSON.parse(
                localStorage.getItem(
                    CHAVE_CONQUISTAS
                ) || "{}"
            );

        } catch {

            return;

        }

        if (
            !conquistas ||
            typeof conquistas !== "object" ||
            Array.isArray(conquistas)
        ) return;

        for (const id of Object.keys(conquistas)) {

            if (!conquistas[id]) continue;

            if (!Object.hasOwn(titulos, id)) continue;

            const especial =
                id === "amor-lendario" ||
                id === "mascote-lendario";

            const enviada =
                window.adicionarNotificacaoAmor({

                    id: "conquista-desbloqueada-" + id,

                    titulo: especial
                        ? "Uma conquista lendária!"
                        : "Nova conquista desbloqueada!",

                    mensagem:
                        "Parabéns, minha princesa! Você conquistou \"" +
                        titulos[id] +
                        "\". Tenho muito orgulho de você! ♥",

                    icone: especial ? "👑" : "🏆",

                    tipo: "conquista"

                });

            if (enviada) break;

        }

    }

    setTimeout(
        verificarConquistas,
        30000
    );

    setInterval(
        verificarConquistas,
        15000
    );

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                verificarConquistas();

            }

        }
    );

})();

/* FIM DAS NOTIFICAÇÕES DAS CONQUISTAS */

/* =========================================
   FIREBASE - NOTIFICAÇÕES PUSH
========================================= */

const CONFIG_FIREBASE_PUSH = {

    apiKey: "AIzaSyAMx3BYzRHe0ou3wqqYj3HQAq7R4BBwXwA",

    authDomain: "nosso-amor-d1cd6.firebaseapp.com",

    projectId: "nosso-amor-d1cd6",

    storageBucket: "nosso-amor-d1cd6.firebasestorage.app",

    messagingSenderId: "154722443426",

    appId: "1:154722443426:web:17c3d8be414fab9fe777fb"

};

const CHAVE_VAPID_PUSH =
    "BIB1TfUh1Zmo0y4xR8nBX0ZklB77qudHYcseTppmkN9LQbSffcMnKrcr4k4fyb1QMK02YgU_O9Kgygvr7HLCjQQ";

let messagingPush = null;

// Cadastro privado por convite (o código não fica no repositório).
const CHAVE_CONVITE_PUSH = "nosso-amor-convite-push";
const conviteRecebido = new URLSearchParams(location.hash.slice(1)).get("convite");
if (conviteRecebido && /^[a-f0-9]{48}$/.test(conviteRecebido)) {
    localStorage.setItem(CHAVE_CONVITE_PUSH, conviteRecebido);
    history.replaceState(null, "", location.pathname + location.search);
}
async function registrarPushNaNuvem(token) {
    const convite = localStorage.getItem(CHAVE_CONVITE_PUSH);
    if (!convite) throw new Error("Abra o link privado de convite para ativar as notificações.");
    const uid = await window.identificarDispositivoNossoAmor();
    if (!uid) throw new Error("Não foi possível autenticar o dispositivo.");
    await firebase.firestore().collection("convitesPush").doc(convite).update({uid, token});
}



async function inicializarFirebasePush() {

    try {

        if (typeof firebase === "undefined") {
            return false;
        }

        if (!window.isSecureContext) {
            return false;
        }

        if (!("serviceWorker" in navigator)) {
            return false;
        }

        if (!("Notification" in window)) {
            return false;
        }

        if (!(await firebase.messaging.isSupported())) {
            return false;
        }

        if (!firebase.apps.length) {

            firebase.initializeApp(
                CONFIG_FIREBASE_PUSH
            );

        }

        messagingPush = firebase.messaging();

        return true;

    } catch (erro) {

        console.warn(
            "Firebase Push indisponível:",
            erro
        );

        return false;

    }

}

/* FIM DA CONFIGURAÇÃO DO FIREBASE PUSH */

/* =========================================
   ATIVAR NOTIFICAÇÕES PUSH
========================================= */

async function ativarNotificacoesPush() {

    const status = document.getElementById(
        "config-status-push"
    );

    const botao = document.getElementById(
        "config-ativar-push"
    );

    const desativar = document.getElementById(
        "config-desativar-push"
    );

    botao.disabled = true;

    try {

        if (
            !window.isSecureContext ||
            !("Notification" in window) ||
            !("serviceWorker" in navigator)
        ) {

            status.textContent =
                "Este navegador não suporta notificações push.";

            return;

        }

        const permissao =
            await Notification.requestPermission();

        if (permissao !== "granted") {

            status.textContent =
                "Permissão para notificações não concedida.";

            return;

        }

        status.textContent =
            "Conectando ao nosso cantinho...";

        const disponivel =
            await inicializarFirebasePush();

        if (!disponivel) {

            status.textContent =
                "Não foi possível conectar ao Firebase.";

            return;

        }

        const registro =
            await navigator.serviceWorker.getRegistration();

        if (!registro || !registro.active) {

            status.textContent =
                "Service worker ainda não está disponível.";

            return;

        }

        const token = await messagingPush.getToken({

            vapidKey: CHAVE_VAPID_PUSH,

            serviceWorkerRegistration: registro

        });

        if (!token) {

            throw new Error(
                "Não foi possível registrar o dispositivo."
            );

        }

        await registrarPushNaNuvem(token);
        localStorage.setItem(
            "nosso-amor-push-token",
            token
        );

        status.textContent =
            "Dispositivo registrado com sucesso! ❤️";

        botao.hidden = true;

        desativar.hidden = false;

    } catch (erro) {

        console.error(
            "Erro ao ativar notificações:",
            erro
        );

        status.textContent =
            erro.message || "Não foi possível ativar. Tente novamente.";

    } finally {

        botao.disabled = false;

    }

}

document.getElementById(
    "config-ativar-push"
)?.addEventListener(
    "click",
    ativarNotificacoesPush
);

/* FIM DA ATIVAÇÃO DAS NOTIFICAÇÕES PUSH */

/* =========================================
   DESATIVAR NOTIFICAÇÕES PUSH
========================================= */

async function desativarNotificacoesPush() {

    const status = document.getElementById(
        "config-status-push"
    );

    const ativar = document.getElementById(
        "config-ativar-push"
    );

    const desativar = document.getElementById(
        "config-desativar-push"
    );

    desativar.disabled = true;

    try {

        status.textContent =
            "Desativando notificações...";

        const disponivel =
            await inicializarFirebasePush();

        if (!disponivel) {

            throw new Error(
                "Firebase indisponível."
            );

        }

        const registro = await navigator.serviceWorker.ready;

await messagingPush.getToken({
    vapidKey: CHAVE_VAPID_PUSH,
    serviceWorkerRegistration: registro
});

await messagingPush.deleteToken();
if (localStorage.getItem(CHAVE_CONVITE_PUSH)) {
    await registrarPushNaNuvem("");
}

        localStorage.removeItem(
            "nosso-amor-push-token"
        );

        status.textContent =
            "Notificações no celular desativadas.";

        ativar.hidden = false;

        desativar.hidden = true;

    } catch (erro) {

        console.error(
            "Erro ao desativar notificações:",
            erro
        );

        status.textContent =
            "Não foi possível desativar. Tente novamente.";

    } finally {

        desativar.disabled = false;

    }

}

document.getElementById(
    "config-desativar-push"
)?.addEventListener(
    "click",
    desativarNotificacoesPush
);

/* FIM DA DESATIVAÇÃO DAS NOTIFICAÇÕES PUSH */

/* =========================================
   RECUPERAR ESTADO DAS NOTIFICAÇÕES PUSH
========================================= */

function atualizarEstadoPush() {

    const status = document.getElementById(
        "config-status-push"
    );

    const ativar = document.getElementById(
        "config-ativar-push"
    );

    const desativar = document.getElementById(
        "config-desativar-push"
    );

    if (!status || !ativar || !desativar) return;

    if (
        !window.isSecureContext ||
        !("Notification" in window) ||
        !("serviceWorker" in navigator)
    ) {

        status.textContent =
            "Notificações push indisponíveis neste navegador.";

        ativar.hidden = true;

        desativar.hidden = true;

        return;

    }

    const token = localStorage.getItem(
        "nosso-amor-push-token"
    );

    const permissao = Notification.permission;

    if (permissao === "denied") {

        status.textContent =
            "Notificações bloqueadas nas configurações do navegador.";

        ativar.hidden = true;

        desativar.hidden = !token;

        return;

    }

    if (token && permissao === "granted") {

        status.textContent =
            "Notificações no celular ativadas! ❤️";

        ativar.hidden = true;

        desativar.hidden = false;

    } else {

        status.textContent =
            "Notificações no celular ainda não ativadas.";

        ativar.hidden = false;

        desativar.hidden = true;

    }

}

atualizarEstadoPush();

document.addEventListener(
    "visibilitychange",
    () => {

        if (!document.hidden) {

            atualizarEstadoPush();

        }

    }
);

/* FIM DA RECUPERAÇÃO DO ESTADO PUSH */

/* =========================================
   RECEBER NOTIFICAÇÕES PUSH NO APP
========================================= */

(async function iniciarRecebimentoPush() {

    const disponivel =
        await inicializarFirebasePush();

    if (!disponivel) return;

    messagingPush.onMessage((payload) => {

        const dados = payload.data || {};

        const notificacao =
            payload.notification || {};

        const titulo =
            dados.titulo ||
            notificacao.title ||
            "Uma mensagem de amor";

        const mensagem =
            dados.mensagem ||
            notificacao.body ||
            "Você recebeu uma mensagem especial!";

        const id =
            dados.id ||
            payload.messageId ||
            "push-" + Date.now();

        if (
            typeof window.adicionarNotificacaoAmor
            !== "function"
        ) {
            return;
        }

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function" &&
            !window.notificacoesNossoAmorAtivas()
        ) {
            return;
        }

        if (
            Date.now() < DATA_LIBERACAO.getTime() ||
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) {
            return;
        }

        window.adicionarNotificacaoAmor({

            id: id,

            titulo: titulo,

            mensagem: mensagem,

            icone: dados.icone || "💌",

            tipo: dados.tipo || "push"

        });

    });

})();

/* FIM DO RECEBIMENTO PUSH NO APP */

/* =========================================
   SINCRONIZAR HISTÓRICO DAS NOTIFICAÇÕES PUSH
========================================= */

(function iniciarHistoricoPush() {

    let sincronizando = false;

    function abrirBancoPush() {

        return new Promise((resolve, reject) => {

            const pedido = indexedDB.open(
                "nosso-amor-push",
                1
            );

            pedido.onupgradeneeded = () => {

                const banco = pedido.result;

                if (
                    !banco.objectStoreNames.contains(
                        "notificacoes"
                    )
                ) {

                    banco.createObjectStore(
                        "notificacoes",
                        { keyPath: "id" }
                    );

                }

            };

            pedido.onsuccess = () => {
                resolve(pedido.result);
            };

            pedido.onerror = () => {
                reject(pedido.error);
            };

        });

    }

    function lerMensagens(banco) {

        return new Promise((resolve, reject) => {

            const transacao = banco.transaction(
                "notificacoes",
                "readonly"
            );

            const pedido = transacao
                .objectStore("notificacoes")
                .getAll();

            pedido.onsuccess = () => {
                resolve(pedido.result);
            };

            pedido.onerror = () => {
                reject(pedido.error);
            };

        });

    }

    function removerMensagem(banco, id) {

        return new Promise((resolve, reject) => {

            const transacao = banco.transaction(
                "notificacoes",
                "readwrite"
            );

            transacao
                .objectStore("notificacoes")
                .delete(id);

            transacao.oncomplete = () => {
                resolve();
            };

            transacao.onerror = () => {
                reject(transacao.error);
            };

            transacao.onabort = () => {
                reject(transacao.error);
            };

        });

    }

    async function sincronizarHistoricoPush() {

        if (sincronizando) return;

        if (document.hidden) return;

        if (!("indexedDB" in window)) return;

        if (
            Date.now() < DATA_LIBERACAO.getTime()
        ) return;

        if (
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) return;

        const menu = document.getElementById(
            "menu-principal"
        );

        if (
            !menu ||
            !menu.classList.contains("ativa")
        ) return;

        if (
            typeof window.adicionarNotificacaoAmor
            !== "function"
        ) return;

        if (
            typeof window.notificacaoAmorExiste
            !== "function"
        ) return;

        if (
            typeof window.notificacoesNossoAmorAtivas
            === "function" &&
            !window.notificacoesNossoAmorAtivas()
        ) return;

        sincronizando = true;

        let banco = null;

        try {

            banco = await abrirBancoPush();

            const mensagens =
                await lerMensagens(banco);

            mensagens.sort(
                (a, b) =>
                    new Date(a.data) -
                    new Date(b.data)
            );

            for (const mensagem of mensagens) {

                if (
                    !window.notificacaoAmorExiste(
                        mensagem.id
                    )
                ) {

                    window.adicionarNotificacaoAmor({

                        id: mensagem.id,

                        titulo: mensagem.titulo,

                        mensagem: mensagem.mensagem,

                        icone: mensagem.icone || "💌",

                        tipo: mensagem.tipo || "push",

                        data: mensagem.data,

                        aviso: false

                    });

                }

                if (
                    window.notificacaoAmorExiste(
                        mensagem.id
                    )
                ) {

                    await removerMensagem(
                        banco,
                        mensagem.id
                    );

                }

            }

        } catch (erro) {

            console.warn(
                "Erro ao sincronizar histórico push:",
                erro
            );

        } finally {

            if (banco) banco.close();

            sincronizando = false;

        }

    }

    setTimeout(
        sincronizarHistoricoPush,
        3000
    );

    setInterval(
        sincronizarHistoricoPush,
        15000
    );

    document.addEventListener(
        "visibilitychange",
        sincronizarHistoricoPush
    );

    document.addEventListener(
        "nosso-amor-config-alterada",
        sincronizarHistoricoPush
    );

})();

/* FIM DA SINCRONIZAÇÃO DO HISTÓRICO PUSH */

/* =========================================
   AUTENTICAÇÃO PARA SINCRONIZAÇÃO
========================================= */

window.identificarDispositivoNossoAmor = async function () {

    try {

        if (typeof firebase === "undefined" ||
            !firebase.apps.length) {
            throw new Error("Firebase não inicializado.");
        }

        const auth = firebase.auth();

        await auth.setPersistence(
            firebase.auth.Auth.Persistence.LOCAL
        );

        const usuario = await new Promise((resolve, reject) => {

            const cancelar = auth.onAuthStateChanged(
                usuario => {
                    cancelar();
                    resolve(usuario);
                },
                reject
            );

        });

        if (usuario) {
            console.log("Dispositivo identificado:", usuario.uid);
            return usuario.uid;
        }

        const resultado = await auth.signInAnonymously();

        console.log(
            "Dispositivo identificado:",
            resultado.user.uid
        );

        return resultado.user.uid;

    } catch (erro) {

        console.error("Erro na autenticação:", erro);

        return null;

    }

};

/* FIM DA AUTENTICAÇÃO */

/* ========================================
   COMO VOCÊ ESTÁ HOJE?
======================================== */

(function iniciarCantinhoHumor() {

    const tela = document.getElementById("humor");

    if (!tela) return;

    const CHAVE = "nosso-amor-humor";

    const sentimentos = {

        apaixonada: {
            nome: "Apaixonada",
            icone: "🥰",
            mensagens: [
                "Meu coração também bate mais forte por você.",
                "Amar você é uma das melhores partes da minha vida.",
                "Que sorte a minha poder chamar você de meu amor.",
                "Você é meu pensamento favorito.",
                "Quero viver muitos momentos lindos ao seu lado.",
                "Seu carinho transforma meus dias.",
                "Eu escolheria você novamente.",
                "Meu lugar favorito é pertinho de você.",
                "Você deixa meu mundo mais bonito.",
                "Que Deus continue abençoando nosso amor.",
                "Seu sorriso é meu ponto fraco.",
                "Cada lembrança nossa tem um lugar no meu coração.",
                "Amo até os pequenos detalhes de você.",
                "Meu coração encontrou um cantinho especial em você.",
                "Quero construir muitas memórias contigo.",
                "Você é minha companhia favorita.",
                "Nunca me canso de dizer que te amo.",
                "Que nosso amor cresça a cada dia.",
                "Até os dias comuns ficam especiais com você.",
                "Deus, você e eu. Hoje e sempre."
            ]
        },

        feliz: {
            nome: "Feliz",
            icone: "😊",
            mensagens: [
                "Que alegria saber que você está feliz!",
                "Seu sorriso deixa meu dia mais bonito.",
                "Aproveite cada segundo desse momento.",
                "Que Deus multiplique suas alegrias.",
                "Você merece viver momentos maravilhosos.",
                "Guarde essa felicidade no coração.",
                "Queria estar aí comemorando com você.",
                "Que seu dia continue cheio de coisas boas.",
                "Sua felicidade é muito importante para mim.",
                "Nunca deixe de aproveitar as pequenas alegrias.",
                "Que hoje seja mais uma lembrança bonita.",
                "Seu sorriso é um presente.",
                "Celebre até suas pequenas conquistas.",
                "Que venham muitos outros dias assim.",
                "Estou torcendo pela sua felicidade.",
                "Você merece motivos sinceros para sorrir.",
                "Aproveite essa energia boa, meu amor.",
                "Que a alegria encontre sempre espaço no seu coração.",
                "Fico feliz por saber que seu dia está bom.",
                "Que Deus conserve esse sorriso lindo."
            ]
        },

        tranquila: {
            nome: "Tranquila",
            icone: "😌",
            mensagens: [
                "Que Deus conserve essa paz no seu coração.",
                "Aproveite esse momento de tranquilidade.",
                "Você merece dias leves.",
                "Não precisa ter pressa para viver.",
                "Que seu coração continue descansando.",
                "Aproveite a beleza das coisas simples.",
                "Que hoje seja um dia de serenidade.",
                "Permita-se aproveitar o silêncio.",
                "Que nada roube sua paz.",
                "Desfrute desse momento, minha princesa.",
                "Nem todo dia precisa ser cheio de tarefas.",
                "Que sua alma encontre descanso.",
                "A vida também acontece nos momentos calmos.",
                "Aproveite seu próprio tempo.",
                "Que Deus guie seus pensamentos.",
                "Espero que essa tranquilidade dure bastante.",
                "Você merece momentos só seus.",
                "Que seu dia seja suave e bonito.",
                "Cuide dessa paz com carinho.",
                "Que seu coração permaneça leve."
            ]
        },

        triste: {
            nome: "Triste",
            icone: "😢",
            mensagens: [
                "Queria estar aí para te abraçar bem forte.",
                "Você não precisa esconder sua tristeza de mim.",
                "Meu carinho por você continua nos dias difíceis.",
                "Tudo bem não estar sorrindo hoje.",
                "Estou aqui se você quiser conversar.",
                "Você merece ser acolhida com carinho.",
                "Que Deus conforte seu coração.",
                "Não precisa fingir que está tudo bem.",
                "Respeite seus sentimentos, meu amor.",
                "Queria poder segurar sua mão agora.",
                "Você pode descansar um pouquinho.",
                "Se quiser desabafar, quero te ouvir.",
                "Um dia difícil não define sua história.",
                "Não se cobre tanto hoje.",
                "Espero que encontre algum conforto neste dia.",
                "Seu coração merece cuidado.",
                "Você não precisa enfrentar tudo sozinha.",
                "Permita-se sentir o que está sentindo.",
                "Mesmo nos dias cinzentos, meu carinho permanece.",
                "Receba daqui um abraço cheio de amor."
            ]
        },

        ansiosa: {
            nome: "Ansiosa",
            icone: "😰",
            mensagens: [
                "Você não precisa resolver tudo agora.",
                "Faça uma coisa de cada vez, meu amor.",
                "Respeite o seu próprio ritmo.",
                "Não se cobre por coisas fora do seu controle.",
                "Que Deus traga conforto ao seu coração.",
                "Você pode pedir ajuda quando precisar.",
                "Não precisa ter todas as respostas hoje.",
                "Permita-se fazer uma pequena pausa.",
                "Se quiser conversar, estou aqui.",
                "Seu bem-estar é importante para mim.",
                "Você merece momentos de descanso.",
                "Concentre-se no que consegue fazer agora.",
                "Não precisa carregar todas as preocupações de uma vez.",
                "Seja gentil consigo mesma.",
                "Você pode deixar algumas tarefas para depois.",
                "Espero que encontre um momento de calma.",
                "Não precisa esconder suas preocupações.",
                "Queria estar aí segurando sua mão.",
                "Cada pequeno passo também importa.",
                "Meu carinho por você não depende de produtividade."
            ]
        },

        cansada: {
            nome: "Cansada",
            icone: "😴",
            mensagens: [
                "Descanse, minha princesa.",
                "Você merece uma boa noite de sono.",
                "Não precisa fazer tudo hoje.",
                "Cuide de você com carinho.",
                "Queria estar aí fazendo cafuné.",
                "Permita-se descansar sem culpa.",
                "Seu descanso também é importante.",
                "Que Deus renove suas forças.",
                "Espero que consiga relaxar um pouquinho.",
                "Você já fez bastante por hoje.",
                "Não precisa ultrapassar seus limites.",
                "Reserve um momento para você.",
                "Que seu descanso seja tranquilo.",
                "Você merece uma pausa.",
                "Queria te cobrir e te dar um beijo na testa.",
                "Deixe o que puder esperar para amanhã.",
                "Seu valor não depende de quanto você produz.",
                "Cuide do seu corpo e do seu coração.",
                "Espero que amanhã você esteja mais descansada.",
                "Receba um cafuné virtual cheio de carinho."
            ]
        },

        irritada: {
            nome: "Irritada",
            icone: "😡",
            mensagens: [
                "Respeite seu tempo, meu amor.",
                "Você tem direito aos seus sentimentos.",
                "Não precisa conversar antes de estar pronta.",
                "Se precisar de espaço, tudo bem.",
                "Quero te ouvir quando você quiser falar.",
                "Não se culpe por estar irritada.",
                "Espero que seu dia fique mais leve.",
                "Você pode estabelecer seus limites.",
                "Seu sentimento merece ser respeitado.",
                "Que Deus te dê sabedoria neste momento.",
                "Não precisa fingir tranquilidade.",
                "Reserve um tempo para cuidar de você.",
                "Você merece ser ouvida.",
                "Podemos conversar com calma depois.",
                "Nem tudo precisa ser resolvido imediatamente.",
                "Meu carinho não desaparece nos dias difíceis.",
                "Espero que encontre um momento de conforto.",
                "Não precisa guardar tudo dentro de você.",
                "Se quiser desabafar, vou te ouvir.",
                "Cuide do seu coração, minha princesa."
            ]
        },

        saudade: {
            nome: "Com saudade",
            icone: "🥺",
            mensagens: [
                "Queria estar pertinho de você agora.",
                "Estou com vontade de te dar um abraço.",
                "Meu coração sente sua falta.",
                "Queria poder aparecer aí de surpresa.",
                "Sinto falta do seu sorriso.",
                "Estou ansioso pelo nosso próximo encontro.",
                "Queria estar segurando sua mão.",
                "Você está sempre nos meus pensamentos.",
                "Que saudade dos nossos momentos juntos.",
                "Queria ouvir sua voz agora.",
                "Receba um beijo virtual bem demorado.",
                "A distância não diminui meu carinho.",
                "Queria estar fazendo cafuné em você.",
                "Guardo nossas lembranças com muito amor.",
                "Espero te abraçar novamente em breve.",
                "Você faz falta nos pequenos momentos.",
                "Queria estar aí rindo de qualquer coisa contigo.",
                "Que Deus cuide de nós enquanto estamos longe.",
                "Nosso próximo abraço vai ser especial.",
                "Te amo, disgraça. Estou morrendo de saudade!"
            ]
        }
    };

    const $ = id => document.getElementById(id);

    const botoes = tela.querySelectorAll(".humor-opcao");

    const anotacao = $("humor-anotacao");
    const salvar = $("humor-salvar");
    const aviso = $("humor-aviso");

    let registros = {};
    let selecionado = null;
    let mensagemAtual = "";
    let diaAtual = dataLocal(new Date());

    let mesExibido = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1
    );

    /* CARREGAR REGISTROS */

    try {
        const dados = JSON.parse(
            localStorage.getItem(CHAVE) || "{}"
        );

        if (
            dados &&
            typeof dados === "object" &&
            !Array.isArray(dados)
        ) {
            registros = dados;
        }

    } catch (erro) {
        console.error("Erro ao carregar sentimentos:", erro);
    }

    /* DATA LOCAL */

    function dataLocal(data) {

        const ano = data.getFullYear();

        const mes = String(
            data.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            data.getDate()
        ).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;
    }

    function formatarData(data) {

        const partes = data.split("-");

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function registroValido(registro) {

        return registro &&
            Object.hasOwn(sentimentos, registro.humor);
    }

    function salvarRegistros(novosRegistros) {

        try {

            localStorage.setItem(
                CHAVE,
                JSON.stringify(novosRegistros)
            );

            registros = novosRegistros;

            return true;

        } catch (erro) {

            aviso.textContent =
                "Não foi possível salvar neste dispositivo.";

            console.error(erro);

            return false;
        }
    }

    /* SELECIONAR SENTIMENTO */

    function selecionarHumor(humor, mensagem = null) {

        if (!Object.hasOwn(sentimentos, humor)) return;

        selecionado = humor;

        botoes.forEach(botao => {

            const ativo = botao.dataset.humor === humor;

            botao.classList.toggle(
                "selecionada",
                ativo
            );

            botao.setAttribute(
                "aria-pressed",
                String(ativo)
            );
        });

        const sentimento = sentimentos[humor];

        mensagemAtual = mensagem ||
            sentimento.mensagens[
                Math.floor(
                    Math.random() *
                    sentimento.mensagens.length
                )
            ];

        $("humor-mensagem").hidden = false;

        $("humor-mensagem-icone").textContent =
            sentimento.icone;

        $("humor-mensagem-texto").textContent =
            mensagemAtual;

        salvar.disabled = false;

        aviso.textContent = "";
    }

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            verificarNovoDia();

            selecionarHumor(
                botao.dataset.humor
            );
        });
    });

    /* CONTADOR DE CARACTERES */

    function atualizarContador() {

        $("humor-contador").textContent =
            `${anotacao.value.length}/1000`;
    }

    anotacao.addEventListener(
        "input",
        atualizarContador
    );

    /* GUARDAR SENTIMENTO */

    salvar.addEventListener("click", () => {

        if (verificarNovoDia()) return;

        if (!selecionado) return;

        const hoje = dataLocal(new Date());

        const novosRegistros = {
            ...registros,

            [hoje]: {
                humor: selecionado,
                anotacao: anotacao.value.trim(),
                mensagem: mensagemAtual,
                atualizadoEm: new Date().toISOString()
            }
        };

        if (!salvarRegistros(novosRegistros)) return;

        aviso.textContent =
            "Seu sentimento foi guardado com carinho! 💗";

        mesExibido = new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1
        );

        atualizarTudo();
    });

    /* ESTATÍSTICAS */

    function atualizarEstatisticas() {

        const hoje = new Date();

        const inicioSemana = new Date(
            hoje.getFullYear(),
            hoje.getMonth(),
            hoje.getDate()
        );

        inicioSemana.setDate(
            inicioSemana.getDate() -
            inicioSemana.getDay()
        );

        const semana = dataLocal(inicioSemana);
        const hojeTexto = dataLocal(hoje);

        const mes = hojeTexto.slice(0, 7);

        const datas = Object.keys(registros).filter(
            data => registroValido(registros[data])
        );

        $("humor-total").textContent = datas.length;

        $("humor-semana").textContent =
            datas.filter(
                data => data >= semana &&
                        data <= hojeTexto
            ).length;

        $("humor-mes").textContent =
            datas.filter(
                data => data.startsWith(mes)
            ).length;

        const frequencias = {};

        datas.forEach(data => {

            const humor = registros[data].humor;

            frequencias[humor] =
                (frequencias[humor] || 0) + 1;
        });

        const ordem = Object.entries(frequencias)
            .sort((a, b) => b[1] - a[1]);

        if (ordem.length) {

            const frequente =
                sentimentos[ordem[0][0]];

            $("humor-frequente").textContent =
                `${frequente.icone} ${frequente.nome}`;

        } else {

            $("humor-frequente").textContent = "—";
        }
    }

    /* CALENDÁRIO */

    function atualizarCalendario() {

        const grade = $("humor-calendario-dias");

        grade.replaceChildren();

        const ano = mesExibido.getFullYear();
        const mes = mesExibido.getMonth();

        $("humor-calendario-titulo").textContent =
            mesExibido.toLocaleDateString(
                "pt-BR",
                {
                    month: "long",
                    year: "numeric"
                }
            );

        const primeiroDia =
            new Date(ano, mes, 1).getDay();

        const totalDias =
            new Date(ano, mes + 1, 0).getDate();

        for (let i = 0; i < primeiroDia; i++) {

            const vazio = document.createElement("div");

            vazio.className = "humor-dia vazio";

            grade.appendChild(vazio);
        }

        for (let dia = 1; dia <= totalDias; dia++) {

            const data = dataLocal(
                new Date(ano, mes, dia)
            );

            const registro = registros[data];

            const celula = document.createElement(
                registroValido(registro) ? "button" : "div"
            );

            celula.className = "humor-dia";

            celula.textContent = dia;

            if (data === dataLocal(new Date())) {

                celula.classList.add("hoje");
            }

            if (registroValido(registro)) {

                const sentimento =
                    sentimentos[registro.humor];

                celula.type = "button";

                celula.classList.add("registrado");

                const icone =
                    document.createElement("span");

                icone.textContent = sentimento.icone;

                celula.appendChild(icone);

                celula.title = sentimento.nome;

                celula.setAttribute(
                    "aria-label",
                    `${formatarData(data)}: ${sentimento.nome}`
                );

                celula.addEventListener("click", () => {

                    const item = document.getElementById(
                        `humor-registro-${data}`
                    );

                    if (item) {

                        item.scrollIntoView({
                            behavior: "smooth",
                            block: "center"
                        });

                        item.animate(
                            [
                                {
                                    backgroundColor:
                                        "#ff9fc355"
                                },
                                {
                                    backgroundColor:
                                        "#ffffff07"
                                }
                            ],
                            { duration: 1200 }
                        );
                    }
                });
            }

            grade.appendChild(celula);
        }
    }

    $("humor-mes-anterior").addEventListener(
        "click",
        () => {

            mesExibido.setMonth(
                mesExibido.getMonth() - 1
            );

            atualizarCalendario();
        }
    );

    $("humor-mes-seguinte").addEventListener(
        "click",
        () => {

            mesExibido.setMonth(
                mesExibido.getMonth() + 1
            );

            atualizarCalendario();
        }
    );

    /* HISTÓRICO */

    function atualizarHistorico() {

        const lista = $("humor-historico-lista");

        lista.replaceChildren();

        const datas = Object.keys(registros)
            .filter(
                data => registroValido(registros[data])
            )
            .sort()
            .reverse();

        $("humor-historico-vazio").hidden =
            datas.length > 0;

        datas.forEach(data => {

            const registro = registros[data];

            const sentimento =
                sentimentos[registro.humor];

            const card = document.createElement("div");

            card.className = "humor-registro";

            card.id = `humor-registro-${data}`;

            const topo = document.createElement("div");

            topo.className = "humor-registro-topo";

            const icone = document.createElement("span");

            icone.className = "humor-registro-icone";

            icone.textContent = sentimento.icone;

            const info = document.createElement("div");

            const nome = document.createElement("strong");

            nome.textContent = sentimento.nome;

            const dataTexto = document.createElement("small");

            dataTexto.textContent = formatarData(data);

            info.append(nome, dataTexto);

            const excluir = document.createElement("button");

            excluir.className = "humor-excluir";

            excluir.type = "button";

            excluir.textContent = "🗑️";

            excluir.title = "Excluir registro";

            excluir.setAttribute(
                "aria-label",
                `Excluir registro de ${formatarData(data)}`
            );

            excluir.addEventListener("click", () => {

                const confirmar = window.confirm(
                    "Deseja excluir este sentimento do diário?"
                );

                if (!confirmar) return;

                const novosRegistros = {
                    ...registros
                };

                delete novosRegistros[data];

                if (!salvarRegistros(novosRegistros)) {

                    alert("Não foi possível excluir o registro.");

                    return;
                }

                if (data === dataLocal(new Date())) {

                    carregarHoje();
                }

                atualizarTudo();
            });

            topo.append(
                icone,
                info,
                excluir
            );

            card.appendChild(topo);

            if (registro.anotacao) {

                const texto = document.createElement("p");

                texto.textContent = registro.anotacao;

                card.appendChild(texto);
            }

            lista.appendChild(card);
        });
    }

    /* CARREGAR SENTIMENTO DE HOJE */

    function carregarHoje() {

        const hoje = dataLocal(new Date());

        const registro = registros[hoje];

        selecionado = null;
        mensagemAtual = "";

        anotacao.value = "";

        salvar.disabled = true;

        aviso.textContent = "";

        $("humor-mensagem").hidden = true;

        botoes.forEach(botao => {

            botao.classList.remove("selecionada");

            botao.setAttribute(
                "aria-pressed",
                "false"
            );
        });

        if (registroValido(registro)) {

            selecionarHumor(
                registro.humor,
                registro.mensagem
            );

            anotacao.value =
                registro.anotacao || "";

            aviso.textContent =
                "Você já registrou seu sentimento hoje. 💗";
        }

        atualizarContador();
    }

    /* VIRADA DO DIA */

    function verificarNovoDia() {

        const hoje = dataLocal(new Date());

        if (hoje === diaAtual) return false;

        diaAtual = hoje;

        mesExibido = new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1
        );

        carregarHoje();

        atualizarTudo();

        return true;
    }

    /* ATUALIZAR TUDO */

    function atualizarTudo() {

        atualizarEstatisticas();

        atualizarCalendario();

        atualizarHistorico();
    }

    /* INICIALIZAÇÃO */

    carregarHoje();

    atualizarTudo();

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                verificarNovoDia();

                atualizarTudo();
            }
        }
    );

    setInterval(
        verificarNovoDia,
        30000
    );

})();

/* FIM DO CANTINHO DE SENTIMENTOS */

/* ========================================
   ECONOMIA DO AMOR
======================================== */

(function iniciarEconomiaAmor() {

    const tela = document.getElementById("economia");

    if (!tela) return;

    const CHAVE = "nosso-amor-economia";

    const META = 1000;

    const $ = id => document.getElementById(id);

    /* ITENS DA LOJINHA */

    const itens = [
    {
        "id": "vale-carta",
        "nome": "Cartinha exclusiva",
        "icone": "💌",
        "preco": 50,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-declaracao",
        "nome": "Declaração surpresa",
        "icone": "💗",
        "preco": 80,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-massagem",
        "nome": "Cupom de massagem",
        "icone": "💆",
        "preco": 100,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-abraco",
        "nome": "Cupom de abraço demorado",
        "icone": "🤗",
        "preco": 100,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-chocolate",
        "nome": "Vale chocolate",
        "icone": "🍫",
        "preco": 150,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-filme",
        "nome": "Vale filme juntinhos",
        "icone": "🎬",
        "preco": 200,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-lanche",
        "nome": "Vale lanche",
        "icone": "🍔",
        "preco": 250,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-flores",
        "nome": "Vale flores",
        "icone": "🌹",
        "preco": 350,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-presente",
        "nome": "Vale presente surpresa",
        "icone": "🎁",
        "preco": 500,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    },
    {
        "id": "vale-encontro",
        "nome": "Vale encontro especial",
        "icone": "❤️",
        "preco": 1000,
        "descricao": "Combine o resgate com seu amor pelo WhatsApp."
    }
];

    /* DADOS INICIAIS */

    function dadosIniciais() {

        return {
            saldo: 0,
            cofrinho: 0,
            totalGanho: 0,
            totalGasto: 0,
            inventario: [],
            resgates: {},
            historico: [],
            recompensas: {}
        };
    }

    function carregar() {

        try {

            const dados = JSON.parse(
                localStorage.getItem(CHAVE) || "null"
            );

            if (!dados || typeof dados !== "object") {
                return dadosIniciais();
            }

            return {
                ...dadosIniciais(),
                ...dados
            };

        } catch (erro) {

            console.error(
                "Erro ao carregar economia:",
                erro
            );

            return dadosIniciais();
        }
    }

    let estado = carregar();

    let filtroAtual = "todos";

    function salvar(novoEstado) {

        try {

            localStorage.setItem(
                CHAVE,
                JSON.stringify(novoEstado)
            );

            estado = novoEstado;

            return true;

        } catch (erro) {

            console.error(
                "Erro ao salvar economia:",
                erro
            );

            return false;
        }
    }

    function copiarEstado() {

        return JSON.parse(
            JSON.stringify(estado)
        );
    }

    /* DATA LOCAL */

    function hoje() {

        const data = new Date();

        const ano = data.getFullYear();

        const mes = String(
            data.getMonth() + 1
        ).padStart(2, "0");

        const dia = String(
            data.getDate()
        ).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;
    }

    function formatarNumero(numero) {

        return Number(numero).toLocaleString("pt-BR");
    }

    /* MOVIMENTAÇÕES */

    function registrarMovimento(
        dados,
        tipo,
        valor,
        descricao,
        icone
    ) {

        dados.historico.unshift({

            tipo,
            valor,
            descricao,
            icone,

            data: new Date().toISOString()

        });

        dados.historico =
            dados.historico.slice(0, 300);
    }

    /* RECEBER MOEDAS */

    function receberMoedas(
        id,
        quantidade,
        descricao,
        icone = "🪙"
    ) {

        estado = carregar();

        if (
            typeof id !== "string" ||
            !id ||
            !Number.isSafeInteger(quantidade) ||
            quantidade <= 0
        ) {
            return false;
        }

        if (
            Object.hasOwn(
                estado.recompensas,
                id
            )
        ) {
            return false;
        }

        const novosDados = copiarEstado();

        novosDados.saldo += quantidade;

        novosDados.totalGanho += quantidade;

        novosDados.recompensas[id] =
            new Date().toISOString();

        registrarMovimento(
            novosDados,
            "ganho",
            quantidade,
            descricao,
            icone
        );

        if (!salvar(novosDados)) return false;

        atualizarTudo();

        animarSaldo();

        return true;
    }

    /* INTEGRAÇÃO COM OUTROS RECURSOS */

    window.receberMoedasAmor = receberMoedas;

    window.consultarEconomiaAmor = function () {

        return JSON.parse(
            JSON.stringify(carregar())
        );
    };

    window.consultarItensAmor = function () {

        return itens.map(item => ({
            ...item
        }));
    };

    /* ANIMAÇÃO DO SALDO */

    function animarSaldo() {

        const elemento =
            tela.querySelector(".economia-saldo");

        if (!elemento) return;

        elemento.classList.remove("animar");

        void elemento.offsetWidth;

        elemento.classList.add("animar");
    }

    /* PRESENTE DIÁRIO */

    $("economia-resgatar").addEventListener(
        "click",
        () => {

            const recebeu = receberMoedas(
                "diaria-" + hoje(),
                10,
                "Presente diário",
                "🎁"
            );

            if (!recebeu) {

                atualizarPresenteDiario();

                return;
            }

            $("economia-tempo-diario").textContent =
                "Você recebeu 10 moedas! 💗";

        }
    );

    function atualizarPresenteDiario() {

        const botao = $("economia-resgatar");

        const texto = $("economia-tempo-diario");

        const resgatado = Object.hasOwn(
            estado.recompensas,
            "diaria-" + hoje()
        );

        botao.disabled = resgatado;

        if (!resgatado) {

            botao.textContent =
                "RESGATAR PRESENTE ♥";

            texto.textContent =
                "Seu presente está esperando por você!";

            return;
        }

        botao.textContent =
            "PRESENTE RESGATADO ✓";

        const agora = new Date();

        const amanha = new Date(
            agora.getFullYear(),
            agora.getMonth(),
            agora.getDate() + 1
        );

        const segundos = Math.max(
            0,
            Math.ceil(
                (amanha - agora) / 1000
            )
        );

        const horas = String(
            Math.floor(segundos / 3600)
        ).padStart(2, "0");

        const minutos = String(
            Math.floor((segundos % 3600) / 60)
        ).padStart(2, "0");

        const restante = String(
            segundos % 60
        ).padStart(2, "0");

        texto.textContent =
            `Próximo presente em ${horas}:${minutos}:${restante}`;
    }

    /* COFRINHO */

    function movimentarCofrinho(tipo) {

        estado = carregar();

        const campo = $("economia-quantidade");

        const aviso = $("economia-aviso-cofrinho");

        const quantidade = Number(campo.value);

        if (
            !Number.isSafeInteger(quantidade) ||
            quantidade <= 0
        ) {

            aviso.textContent =
                "Digite uma quantidade válida de moedas.";

            return;
        }

        const novosDados = copiarEstado();

        if (tipo === "depositar") {

            if (quantidade > novosDados.saldo) {

                aviso.textContent =
                    "Você não possui moedas suficientes.";

                return;
            }

            novosDados.saldo -= quantidade;

            novosDados.cofrinho += quantidade;

            registrarMovimento(
                novosDados,
                "deposito",
                quantidade,
                "Moedas guardadas no cofrinho",
                "🐷"
            );

        } else {

            if (quantidade > novosDados.cofrinho) {

                aviso.textContent =
                    "Seu cofrinho não possui essa quantidade.";

                return;
            }

            novosDados.cofrinho -= quantidade;

            novosDados.saldo += quantidade;

            registrarMovimento(
                novosDados,
                "retirada",
                quantidade,
                "Moedas retiradas do cofrinho",
                "🪙"
            );
        }

        if (!salvar(novosDados)) {

            aviso.textContent =
                "Não foi possível salvar a movimentação.";

            return;
        }

        campo.value = "";

        aviso.textContent =
            tipo === "depositar"
                ? "Moedas guardadas com carinho! 💗"
                : "Moedas devolvidas à carteira!";

        atualizarTudo();
    }

    $("economia-depositar").addEventListener(
        "click",
        () => movimentarCofrinho("depositar")
    );

    $("economia-retirar").addEventListener(
        "click",
        () => movimentarCofrinho("retirar")
    );

    /* COMPRAR ITEM */

    function comprarItem(id) {

        estado = carregar();

        const item = itens.find(
            produto => produto.id === id
        );

        const aviso = $("economia-aviso-loja");

        if (!item) return;

        if (estado.inventario.includes(id)) {

            aviso.textContent =
                "Você já possui esse item.";

            return;
        }

        if (estado.saldo < item.preco) {

            aviso.textContent =
                "Você ainda não possui moedas suficientes.";

            return;
        }

        const confirmar = window.confirm(
            `Comprar ${item.nome} por ${item.preco} moedas?`
        );

        if (!confirmar) return;

        estado = carregar();

        if (
            estado.inventario.includes(id) ||
            estado.saldo < item.preco
        ) {

            atualizarTudo();

            return;
        }

        const novosDados = copiarEstado();

        novosDados.saldo -= item.preco;

        novosDados.totalGasto += item.preco;

        novosDados.inventario.push(id);

        registrarMovimento(
            novosDados,
            "gasto",
            item.preco,
            "Compra: " + item.nome,
            item.icone
        );

        if (!salvar(novosDados)) {

            aviso.textContent =
                "Não foi possível concluir a compra.";

            return;
        }

        aviso.textContent =
            `${item.icone} ${item.nome} comprado com sucesso!`;

        atualizarTudo();
    }

    /* ATUALIZAR LOJINHA */

    function atualizarLoja() {

        const loja = $("economia-loja");

        loja.replaceChildren();

        itens.forEach(item => {

            const comprado =
                estado.inventario.includes(item.id);

            const card = document.createElement("div");

            card.className = "economia-item";

            if (comprado) {

                card.classList.add("comprado");
            }

            const icone = document.createElement("span");

            icone.className = "economia-item-icone";

            icone.textContent = item.icone;

            const nome = document.createElement("strong");

            nome.textContent = item.nome;

            const descricao = document.createElement("small");

            descricao.textContent = item.descricao;

            const preco = document.createElement("span");

            preco.className = "economia-item-preco";

            preco.textContent =
                `🪙 ${formatarNumero(item.preco)}`;

            const botao = document.createElement("button");

            botao.type = "button";

            botao.className = "economia-botao";

            botao.textContent =
                comprado ? "COMPRADO ✓" : "COMPRAR";

            botao.disabled = comprado;

            botao.addEventListener(
                "click",
                () => comprarItem(item.id)
            );

            card.append(
                icone,
                nome,
                descricao,
                preco,
                botao
            );

            loja.appendChild(card);
        });
    }

    /* INVENTÁRIO E RESGATE */
    function atualizarInventario() {
        const inventario = $("economia-inventario");
        inventario.replaceChildren();
        const comprados = itens.filter(item => estado.inventario.includes(item.id));
        $("economia-inventario-vazio").hidden = comprados.length > 0;
        comprados.forEach(item => {
            const card = document.createElement("div");
            card.className = "economia-item-inventario";
            const icone = document.createElement("span");
            icone.textContent = item.icone;
            const nome = document.createElement("strong");
            nome.textContent = item.nome;
            const status = document.createElement("small");
            const resgatado = !!estado.resgates?.[item.id];
            status.textContent = resgatado ? "Resgatado ✓" : "Disponível";
            const botao = document.createElement("button");
            botao.type = "button";
            botao.className = "economia-botao";
            botao.textContent = resgatado ? "Avisar novamente" : "Resgatar";
            botao.addEventListener("click", () => {
                estado = carregar();
                if (!estado.inventario.includes(item.id)) return;
                if (!estado.resgates?.[item.id]) {
                    if (!window.confirm("Resgatar " + item.nome + "? Combine a entrega com seu amor.")) return;
                    estado = carregar();
                    if (!estado.inventario.includes(item.id)) return;
                    const dados = copiarEstado();
                    dados.resgates = dados.resgates || {};
                    dados.resgates[item.id] = dados.resgates[item.id] || new Date().toISOString();
                    if (!salvar(dados)) { alert("Não foi possível salvar o resgate."); return; }
                }
                atualizarTudo();
                window.open("https://wa.me/5531983078828?text=" + encodeURIComponent("Amor, resgatei meu " + item.nome + " na Loja do Amor! Vamos combinar? ♥"), "_blank", "noopener,noreferrer");
            });
            card.append(icone, nome, status, botao);
            inventario.appendChild(card);
        });
    }

    /* HISTÓRICO */

    function atualizarHistorico() {

        const lista = $("economia-historico");

        lista.replaceChildren();

        const movimentos = estado.historico.filter(
            movimento => {

                if (filtroAtual === "ganhos") {

                    return movimento.tipo === "ganho";
                }

                if (filtroAtual === "gastos") {

                    return movimento.tipo === "gasto";
                }

                return true;
            }
        );

        $("economia-historico-vazio").hidden =
            movimentos.length > 0;

        movimentos.forEach(movimento => {

            const card = document.createElement("div");

            card.className = "economia-movimento";

            const icone = document.createElement("span");

            icone.className =
                "economia-movimento-icone";

            icone.textContent = movimento.icone;

            const info = document.createElement("div");

            info.className =
                "economia-movimento-info";

            const nome = document.createElement("strong");

            nome.textContent =
                movimento.descricao;

            const data = document.createElement("small");

            data.textContent = new Date(
                movimento.data
            ).toLocaleString("pt-BR");

            info.append(nome, data);

            const valor = document.createElement("span");

            valor.className =
                "economia-movimento-valor";

            if (movimento.tipo === "ganho") {

                valor.classList.add("ganho");

                valor.textContent =
                    `+${formatarNumero(movimento.valor)}`;

            } else if (movimento.tipo === "gasto") {

                valor.classList.add("gasto");

                valor.textContent =
                    `-${formatarNumero(movimento.valor)}`;

            } else {

                valor.classList.add("transferencia");

                valor.textContent =
                    `↔ ${formatarNumero(movimento.valor)}`;
            }

            card.append(
                icone,
                info,
                valor
            );

            lista.appendChild(card);
        });
    }

    /* FILTROS DO HISTÓRICO */

    const filtros = tela.querySelectorAll(
        "[data-economia-filtro]"
    );

    filtros.forEach(botao => {

        botao.addEventListener("click", () => {

            filtroAtual =
                botao.dataset.economiaFiltro;

            filtros.forEach(item => {

                item.classList.toggle(
                    "ativo",
                    item === botao
                );
            });

            atualizarHistorico();
        });
    });

    /* ATUALIZAR SALDOS */

    function atualizarSaldos() {

        $("economia-saldo").textContent =
            formatarNumero(estado.saldo);

        $("economia-total-ganho").textContent =
            formatarNumero(estado.totalGanho);

        $("economia-total-gasto").textContent =
            formatarNumero(estado.totalGasto);

        $("economia-cofrinho").textContent =
            formatarNumero(estado.cofrinho);

        const porcentagem = Math.min(
            100,
            Math.floor(
                estado.cofrinho / META * 100
            )
        );

        $("economia-progresso").style.width =
            porcentagem + "%";

        $("economia-porcentagem").textContent =
            porcentagem >= 100
                ? "100% — Meta alcançada! 💗"
                : porcentagem + "%";
    }

    /* ATUALIZAÇÃO GERAL */

    function atualizarTudo() {

        atualizarSaldos();

        atualizarPresenteDiario();

        atualizarLoja();

        atualizarInventario();

        atualizarHistorico();
    }

    /* INICIALIZAÇÃO */

    atualizarTudo();

    setInterval(() => {

        if (
            !document.hidden &&
            tela.classList.contains("ativa")
        ) {

            atualizarPresenteDiario();
        }

    }, 1000);

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                estado = carregar();

                atualizarTudo();
            }
        }
    );

    window.addEventListener(
        "storage",
        evento => {

            if (evento.key === CHAVE) {

                estado = carregar();

                atualizarTudo();
            }
        }
    );

    const observador = new MutationObserver(() => {

        if (tela.classList.contains("ativa")) {

            estado = carregar();

            atualizarTudo();
        }
    });

    observador.observe(tela, {
        attributes: true,
        attributeFilter: ["class"]
    });

})();

/* FIM DA ECONOMIA DO AMOR */

/* ========================================
   INTEGRAÇÃO DAS RECOMPENSAS DA ECONOMIA
======================================== */

(function iniciarRecompensasEconomia() {

    if (
        typeof window.receberMoedasAmor !== "function" ||
        typeof window.consultarEconomiaAmor !== "function"
    ) return;

    function ler(chave, padrao = {}) {

        try {

            return JSON.parse(
                localStorage.getItem(chave)
            ) ?? padrao;

        } catch {

            return padrao;
        }
    }

    function hoje() {

        const data = new Date();

        return [
            data.getFullYear(),
            String(data.getMonth() + 1).padStart(2, "0"),
            String(data.getDate()).padStart(2, "0")
        ].join("-");
    }

    function recompensar(id, valor, descricao, icone) {

        return window.receberMoedasAmor(
            id,
            valor,
            descricao,
            icone
        );
    }

    /* QUEBRA-CABEÇAS */

    function verificarQuebraCabeca() {

        const recordes = ler(
            "nosso-amor-quebra-cabeca"
        );

        Object.keys(recordes).forEach(chave => {

            if (!recordes[chave]) return;

            recompensar(
                "jogo-quebra-" + chave,
                20,
                "Quebra-cabeça concluído",
                "🧩"
            );
        });
    }

    /* MINI GAMES */

    function verificarMiniGames() {

        const recordes = ler(
            "nosso-amor-mini-games"
        );

        const nomes = {
            memoria: "Jogo da memória",
            coracoes: "Caça aos corações",
            mascote: "Desafio do Arrozvaldo",
            chuva: "Chuva de amor"
        };

        Object.entries(recordes).forEach(
            ([chave, pontos]) => {

                if (
                    typeof pontos !== "number" ||
                    pontos <= 0
                ) return;

                const jogo = chave.split("-")[0];

                if (!Object.hasOwn(nomes, jogo)) return;

                recompensar(
                    "mini-game-" + chave,
                    20,
                    nomes[jogo] + " concluído",
                    "🎮"
                );
            }
        );
    }

    /* QUIZ DO CASAL */

    function verificarQuiz() {

        const recorde = Number(
            localStorage.getItem(
                "nosso-amor-recorde-quiz"
            )
        ) || 0;

        if (recorde >= 10) {

            recompensar(
                "jogo-quiz-dez",
                20,
                "Quiz do casal: 10 acertos",
                "💗"
            );
        }

        if (recorde >= 15) {

            recompensar(
                "jogo-quiz-perfeito",
                20,
                "Quiz do casal perfeito",
                "👑"
            );
        }
    }

    /* CUIDADOS COM ARROZVALDO */

    function verificarArrozvaldo() {

        const mascote = ler(
            "nosso-amor-arrozvaldo"
        );

        const cuidados = [

            {
                id: "refeicao",
                quantidade: mascote.refeicoes,
                descricao: "Alimentou o Arrozvaldo",
                icone: "🍚"
            },

            {
                id: "carinho",
                quantidade: mascote.carinhos,
                descricao: "Deu carinho ao Arrozvaldo",
                icone: "💗"
            },

            {
                id: "brincadeira",
                quantidade: mascote.brincadeiras,
                descricao: "Brincou com o Arrozvaldo",
                icone: "🐾"
            }

        ];

        cuidados.forEach(cuidado => {

            const quantidade = Number(
                cuidado.quantidade
            ) || 0;

            if (
                !Number.isSafeInteger(quantidade) ||
                quantidade < 1
            ) return;

            const economia =
                window.consultarEconomiaAmor();

            for (let i = 1; i <= quantidade; i++) {

                const id =
                    "arrozvaldo-" + cuidado.id + "-" + i;

                if (
                    Object.hasOwn(
                        economia.recompensas,
                        id
                    )
                ) continue;

                recompensar(
                    id,
                    5,
                    cuidado.descricao,
                    cuidado.icone
                );
            }
        });
    }

    /* CONQUISTAS */

    function verificarConquistas() {

        const conquistas = ler(
            "nosso-amor-conquistas"
        );

        Object.keys(conquistas).forEach(id => {

            if (!conquistas[id]) return;

            recompensar(
                "conquista-" + id,
                50,
                "Conquista desbloqueada",
                "🏆"
            );
        });
    }

    /* CÁPSULAS DO TEMPO */

    function verificarCapsulas() {

        const capsulas = ler(
            "nosso-amor-capsulas"
        );

        Object.keys(capsulas).forEach(id => {

            if (!capsulas[id]) return;

            recompensar(
                "capsula-" + id,
                25,
                "Cápsula do tempo aberta",
                "💌"
            );
        });
    }

    /* CANTINHO DE SENTIMENTOS */

    function verificarSentimentos() {

        const registros = ler(
            "nosso-amor-humor"
        );

        const data = hoje();

        if (!registros[data]?.humor) return;

        recompensar(
            "sentimento-" + data,
            10,
            "Sentimento do dia registrado",
            "💗"
        );
    }

    /* VERIFICAÇÃO AUTOMÁTICA */

    let verificando = false;

    function verificarRecompensas() {

        if (verificando || document.hidden) return;

        if (
            document.body.classList.contains(
                "app-bloqueado"
            )
        ) return;

        verificando = true;

        try {

            verificarQuebraCabeca();

            verificarMiniGames();

            verificarQuiz();

            verificarArrozvaldo();

            verificarConquistas();

            verificarCapsulas();

            verificarSentimentos();

        } catch (erro) {

            console.error(
                "Erro nas recompensas da economia:",
                erro
            );

        } finally {

            verificando = false;
        }
    }

    setTimeout(
        verificarRecompensas,
        1000
    );

    setInterval(
        verificarRecompensas,
        3000
    );

    document.addEventListener(
        "visibilitychange",
        () => {

            if (!document.hidden) {

                verificarRecompensas();
            }
        }
    );

})();

/* FIM DA INTEGRAÇÃO DAS RECOMPENSAS */

// Atualiza o token quando o dispositivo autorizado volta ao app.
window.addEventListener("load", async () => {
    if (!localStorage.getItem(CHAVE_CONVITE_PUSH) || !localStorage.getItem("nosso-amor-push-token") || !window.Notification || Notification.permission !== "granted") return;
    try {
        if (!(await inicializarFirebasePush())) return;
        const registro = await navigator.serviceWorker.ready;
        const token = await messagingPush.getToken({vapidKey: CHAVE_VAPID_PUSH, serviceWorkerRegistration: registro});
        if (token) { await registrarPushNaNuvem(token); localStorage.setItem("nosso-amor-push-token", token); }
    } catch (erro) { console.warn("Cadastro push pendente:", erro); }
});
