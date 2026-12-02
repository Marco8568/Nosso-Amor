"use strict";

// DATA E HORÁRIO DE LIBERAÇÃO DO APLICATIVO
const DATA_LIBERACAO = new Date("2026-12-31T00:00:00-03:00");

// ACESSO SECRETO DO ADMINISTRADOR
const SENHA_SECRETA = "Aliciaesm2";
const CHAVE_ACESSO_SECRETO = "nosso-amor-acesso-secreto";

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
