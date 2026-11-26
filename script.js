(function() {
  const carrossel = document.querySelector("#carousel-principal");
  const slider = carrossel?.querySelector("#slider");

  if (!slider || !carrossel) return;

  const slides = slider.querySelectorAll(".capa");
  const slidesArray = Array.from(slides);
  const totalSlides = slidesArray.length;

  if (totalSlides === 0) return;

  let idx = 1;
  let interval;
  let movendo = false;
  let ultimoClique = 0;

  // CLONES
  const primeiroClone = slidesArray[0].cloneNode(true);
  const ultimoClone = slidesArray[totalSlides - 1].cloneNode(true);

  slider.appendChild(primeiroClone);
  slider.insertBefore(ultimoClone, slider.firstChild);

  slider.style.transform = `translateX(-${idx * 100}%)`;

  // INDICADORES (AGORA LOCAL)
  const indicadoresContainer = document.createElement("div");
  indicadoresContainer.className = "indicadores";

  for (let i = 0; i < totalSlides; i++) {
    const bolinha = document.createElement("span");
    bolinha.className = "bolinha";
    if (i === 0) bolinha.classList.add("ativa");

    bolinha.dataset.index = i;

    bolinha.addEventListener("click", () => {
      idx = i + 1;
      slider.style.transition = "transform 0.5s ease";
      atualizarCarrossel();
      reiniciarLoop();
    });

    indicadoresContainer.appendChild(bolinha);
  }

  // AGORA CORRETO (LOCAL)
  carrossel.appendChild(indicadoresContainer);

  // BOTÕES (LOCAL)
  const btnEsq = carrossel.querySelector(".btn-carrosel.btn-esq");
  const btnDir = carrossel.querySelector(".btn-carrosel.btn-dir");

  function atualizarCarrossel() {
    slider.style.transform = `translateX(-${idx * 100}%)`;

    let atualIndex = idx - 1;
    if (atualIndex >= totalSlides) atualIndex = 0;
    if (atualIndex < 0) atualIndex = totalSlides - 1;

    const bolinhas = carrossel.querySelectorAll(".bolinha");

    bolinhas.forEach((b, i) => {
      b.classList.toggle("ativa", i === atualIndex);
    });
  }

  function proximoSlide() {
    const agora = Date.now();
    const diferenca = agora - ultimoClique;
    const ehRapido = diferenca < 500;

    if (movendo && !ehRapido) return;
    if (idx > totalSlides) return;

    movendo = true;
    ultimoClique = agora;

    const tempo = ehRapido ? "0.2s" : "0.5s";
    const curva = "cubic-bezier(0.22, 1, 0.36, 1)";

    slider.style.transition = `transform ${tempo} ${curva}`;
    idx++;
    atualizarCarrossel();
  }

  function anteriorSlide() {
    const agora = Date.now();
    const diferenca = agora - ultimoClique;
    const ehRapido = diferenca < 500;

    if (movendo && !ehRapido) return;
    if (idx <= 0) return;

    movendo = true;
    ultimoClique = agora;

    const tempo = ehRapido ? "0.2s" : "0.5s";
    const curva = "cubic-bezier(0.22, 1, 0.36, 1)";

    slider.style.transition = `transform ${tempo} ${curva}`;
    idx--;
    atualizarCarrossel();
  }

  slider.addEventListener("transitionend", () => {
    movendo = false;

    if (idx === totalSlides + 1 || idx === 0) {
      slider.style.transition = "none";

      if (idx === totalSlides + 1) idx = 1;
      if (idx === 0) idx = totalSlides;

      void slider.offsetWidth;
      atualizarCarrossel();
    }
  });

  // EVENTOS
  btnDir?.addEventListener("click", () => {
    proximoSlide();
    reiniciarLoop();
  });

  btnEsq?.addEventListener("click", () => {
    anteriorSlide();
    reiniciarLoop();
  });

  function iniciarLoop() {
    interval = setInterval(proximoSlide, 3000);
  }

  function reiniciarLoop() {
    clearInterval(interval);
    iniciarLoop();
  }

  iniciarLoop();
})();

// 2. SCROLL LATERAL (CONTINUAR ASSISTINDO / CATEGORIAS)
// ---------------------------------------------------------------------------
document.querySelectorAll('.carousel-wrapper').forEach(wrapper => {
    const scroll = wrapper.querySelector('.scroll');
    const bEsq = wrapper.querySelector('.botaoE');
    const bDir = wrapper.querySelector('.botaoD');

    if (!scroll || !bEsq || !bDir) return;

    const cards = wrapper.querySelectorAll('.topico, .FilesCapa');

    const atualizarBotoes = () => {

    const maxScroll = scroll.scrollWidth - scroll.clientWidth;
    // Esquerda
      if (scroll.scrollLeft <= 0) {
        bEsq.classList.add("sumir");
      } 
      else {
        bEsq.classList.remove("sumir");
      }
    // Direita
    if (scroll.scrollLeft >= maxScroll - 1) {
        bDir.classList.add("sumir");
      }   
      else {
        bDir.classList.remove("sumir");
      }
    };
    
    const realizarScroll = (sentido) => {
        if (cards.length === 0) return;
        const cardStyle = getComputedStyle(cards[0]);
        const marginRight = parseInt(cardStyle.marginRight) || 0;
        const scrollStep = (cards[0].offsetWidth + marginRight) * 5; // Move 5 itens por vez

        scroll.scrollBy({
            left: sentido === "dir" ? scrollStep : -scrollStep,
            behavior: 'smooth'
        });
    };

    bDir.addEventListener('click', () => realizarScroll("dir"));
    bEsq.addEventListener('click', () => realizarScroll("esq"));

    scroll.addEventListener('scroll', atualizarBotoes);

    atualizarBotoes();
});


// 3. LÓGICA DE FILMES (LOCAL STORAGE)
// ---------------------------------------------------------------------------
(function() {
    function aplicarFilmes(containerId, listaFilmes) {
        const container = document.querySelector(containerId);
        if (!container) return;

        const divs = container.querySelectorAll(".FilesCapa .Films");
        if (divs.length === 0) return;

        divs.forEach((div, i) => {
            const filme = listaFilmes[i % listaFilmes.length];
            
            if (filme && filme.id) {
                div.dataset.id = filme.id;
                div.style.background = `url('${filme.bg}') center/cover no-repeat`;
            } else {
                div.removeAttribute("data-id");
            }
        });
    }

    const filmesTop10 = [
        { id: "superman", bg: "assets/Superman2025.png" }, 
        { id: "esquadrao", bg: "assets/EsquadraoSuicidaV.png" },
        { id: "the_batman", bg: "assets/TheBatman.png" }, 
        { id: "contador", bg: "assets/ContadorV.png" },
        { id: "batman_tdk", bg: "assets/BatmanTDK.png" },
        { id: "Duna", bg: "assets/Duna2.png" },
        { id: "the_batman", bg: "assets/TheBatman.png" },  
        { id: "superman", bg: "assets/Superman2025.png" }, 
        { id: "contador", bg: "assets/ContadorV.png" }, 
        { id: "batman_tdk", bg: "assets/BatmanTDK.png" }
    ];

    const filmesOscar = [
        { id: "batman_tdk", bg: "assets/BatmanTDK.png" },
        { id: "contador", bg: "assets/ContadorV.png" },
        { id: "Duna", bg: "assets/Duna2.png" }, 
        { id: "esquadrao", bg: "assets/EsquadraoSuicidaV.png" },
        { id: "the_batman", bg: "assets/TheBatman.png" }, 
        { id: "superman", bg: "assets/Superman2025.png" }
    ];

    const seriesDestaque = [
        { id: "pacificador", bg: "assets/PacificadorPoster.png" },
        { id: "pinguim", bg: "assets/PinguimPoster.png" },
        { id: "Rick", bg: "assets/RickMorty2025.png" }, 
        { id: "bigbang", bg: "assets/TheBigBangPoster.png" },
        { id: "casadragao", bg: "assets/CasaDragaoPoster.png" },
        { id: "pitt", bg: "assets/ThePittPoster.png" },
        { id: "Rick", bg: "assets/RickMorty2025.png" },  
        { id: "bigbang", bg: "assets/TheBigBangPoster.png" }
    ];

        const SeriesTop10 = [
        { id: "pinguim", bg: "assets/PinguimPoster.png" },
        { id: "pitt", bg: "assets/ThePittPoster.png" }, 
        { id: "pacificador", bg: "assets/PacificadorPoster.png" },
        { id: "casadragao", bg: "assets/CasaDragaoPoster.png" },
        { id: "Rick", bg: "assets/RickMorty2025.png" }, 
        { id: "bigbang", bg: "assets/TheBigBangPoster.png" },
        { id: "pacificador", bg: "assets/PacificadorPoster.png" },
        { id: "casadragao", bg: "assets/CasaDragaoPoster.png" },
    ];

    aplicarFilmes("#carousel-top10", filmesTop10, "filmes_top10");
    aplicarFilmes("#carousel-oscar", filmesOscar, "filmes_oscar");
    aplicarFilmes("#carousel-series", seriesDestaque, "series_destaque");
    aplicarFilmes("#carousel-seriestop10", SeriesTop10, "series_top10");
    if (document.body.classList.contains("films-page")) {
    aplicarFilmes("#carousel-top10", seriesDestaque);
}
})();
// 4. EFEITOS DE OPACIDADE E FOCO (INTERSECTION OBSERVER)
// ---------------------------------------------------------------------------
const observerFoco = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const el = entry.target;
        const isVisible = entry.intersectionRatio >= 0.6;

        if (el.classList.contains('carousel-wrapper')) {
            el.classList.toggle('ativo', isVisible);
            const titulo = el.previousElementSibling;
            if (titulo && titulo.classList.contains('titulos')) {
                titulo.classList.toggle('ativo', isVisible);
            }
        }

        if (el.classList.contains('topico') || el.classList.contains('FilesCapa')) {
            el.classList.toggle('desfoque', !isVisible);
        }
    });
}, { threshold: 0.6 });

document.querySelectorAll('.carousel-wrapper, .topico, .FilesCapa').forEach(item => {
    observerFoco.observe(item);
});


// 5. FILMES - REDIRECIONAMENTO PARA FILMS.HTML COM O ID DO FILME
// ---------------------------------------------------------------------------

const menuBtn = document.querySelector('.menu-btn');
const menuList = document.querySelector('.menu-list');

if (menuBtn && menuList) {
    menuBtn.addEventListener('click', () => menuList.classList.toggle('active'));
}

// EVITA AÇÃO DO BOTÃO USER
document.querySelectorAll('.btn-user').forEach(btn => {
    btn.addEventListener('click', (e) => e.preventDefault());
});

// REDIRECIONAMENTO (HOME → FILMS)
document.addEventListener("click", (e) => {

    const containerFilme = e.target.closest(".Films[data-id]");
    
    if (!containerFilme || e.target.closest("a") || e.target.closest("button")) return;

    const filmeId = containerFilme.getAttribute("data-id");

    if (filmeId && filmeId !== "undefined" && filmeId !== "null") {
        window.location.href = `Films.html?id=${filmeId}`;
    }
});

// CONTROLE NA FILMS.HTML
document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");


    const filmes = document.querySelectorAll(".capaFilms");
    if (filmes.length === 0) return;

    filmes.forEach(f => f.style.display = "none");

let ativo = null;

if (id) {
    ativo = document.querySelector(`.capaFilms[data-id="${id}"]`);
}

if (!ativo) {
    ativo = document.querySelector(`.capaFilms[data-id="superman"]`);
}

if (ativo) {
    ativo.style.display = "flex";
}
});

//6. VER E OCULTAR SENHA NO LOGIN
//----------------------------------------------------

const campoSenha = document.getElementById('senha');
const botaoOlho = document.getElementById('alternar-senha');

const svgAberto = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" height="24px" width="24px" fill="#8a8e97"><path d="M576.5-403.74q39.5-39.73 39.5-96.5 0-56.76-39.74-96.26-39.73-39.5-96.5-39.5-56.76 0-96.26 39.74-39.5 39.73-39.5 96.5 0 56.76 39.74 96.26 39.73 39.5 96.5 39.5 56.76 0 96.26-39.74Zm-173-19.76Q372-455 372-500t31.5-76.5Q435-608 480-608t76.5 31.5Q588-545 588-500t-31.5 76.5Q525-392 480-392t-76.5-31.5ZM252-319.5Q149-387 96-500q53-113 155.86-180.5 102.85-67.5 228-67.5Q605-748 708-680.5 811-613 864-500q-53 113-155.86 180.5-102.85 67.5-228 67.5Q355-252 252-319.5ZM480-500Zm207.5 160.5Q782-399 832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280q113 0 207.5-59.5Z"/></svg>`;

const svgFechado = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" height="24px" width="24px" fill="#8a8e97"><path d="m610-462-24-24q9-54-30.5-91.5T466-606l-24-24q8-3 17-4.5t21-1.5q57 0 96.5 39.5T616-500q0 12-1.5 22t-4.5 16Zm126 122-22-18q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-22-22q33-12 67-17t67-5q124 0 229 68t155 180q-21 45-52.5 85T736-340Zm52 208L636-284q-24 12-64.5 22T480-252q-125 0-229-68T96-500q24-53 64-99.5t84-76.5L132-788l20-20 656 656-20 20ZM264-656q-36 24-75.5 66.5T128-500q50 101 143.5 160.5T480-280q39 0 79-8t57-16l-74-74q-9 6-28 10t-34 4q-57 0-96.5-39.5T344-500q0-14 4-32.5t10-29.5l-94-94Zm277 125Zm-101 51Z"/></svg>`;

botaoOlho.addEventListener('click', function () {
    if (campoSenha.type === 'password') {
        campoSenha.type = 'text';
        botaoOlho.innerHTML = svgFechado;
    } else {
        campoSenha.type = 'password';
        botaoOlho.innerHTML = svgAberto; 
    }
});


/*
==========================================================
SISTEMA DE GLOW UP DINÂMICO PARA O SITE PRINCIPAL( É A LUZ QUE APARECE QUANDO PASSA O MOUSE EM CIMA DOS FILMES)
==========================================================

HTML: nesta ordem:
    <script src="https://cdnjs.cloudflare.com/ajax/libs/color-thief/2.3.2/color-thief.umd.js"></script>
    <script src="script.js"></script>

CSS: neste código:

.FilesCapa:hover {
    transform: scale(1.04);
    box-shadow:
        0 0 20px rgba(var(--glow-color, 255,255,255), 0.4),
        0 0 40px rgba(var(--glow-color, 255,255,255), 0.2),
        0 1vw 2vw rgba(0, 0, 0, 0.35);
    outline: 1px solid white;

}

JAVA SCRIPT:ESSA É A PARTE ONDE ESTÁ O GLOW UP, ABAIXO ESTÁ O JS COMPLETO PARA VOCÊ INDETIFICAR

const colorThief = new ColorThief();

function aplicarFilme(divs, filmes, storageKey) {
  const now = Date.now();
  const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
  const umDia = 24 * 60 * 60 * 1000;

  if (!saved.timestamp || now - saved.timestamp > umDia) {
    const filmesEmbaralhados = shuffle([...filmes]);
    const filmesSelecionados = divs.length <= filmes.length 
      ? filmesEmbaralhados.slice(0, divs.length)
      : filmesEmbaralhados;

    localStorage.setItem(storageKey, JSON.stringify({ timestamp: now, filmes: filmesSelecionados }));
  }

  const atual = JSON.parse(localStorage.getItem(storageKey)).filmes;

divs.forEach((div, index) => {
  const filme = atual[index % atual.length];

  // 1. aplica imagem
  div.style.background = `url('${filme.bg}') center/cover no-repeat`;

  // 2. cria imagem invisível
  const img = new Image();
  img.src = filme.bg;

  // ⚠️ TESTE: deixa comentado por enquanto
  // img.crossOrigin = "anonymous";

  // 3. quando carregar
  img.onload = function () {
    try {
      if (!colorThief) return;

      const color = colorThief.getColor(img);
      console.log("cor detectada:", color);

      div.closest('.FilesCapa')
         .style.setProperty('--glow-color', color.join(','));

    } catch (e) {
      console.warn("Erro ao pegar cor", e);
    }
  }
});
}
*/

