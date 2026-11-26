// 2. SCROLL LATERAL (CONTINUAR ASSISTINDO / CATEGORIAS)
// ---------------------------------------------------------------------------
document.querySelectorAll('.carousel-wrapper').forEach(wrapper => {
    const scroll = wrapper.querySelector('.scroll');
    const bEsq = wrapper.querySelector('.botaoE');
    const bDir = wrapper.querySelector('.botaoD');

    if (!scroll || !bEsq || !bDir) return;

    const cards = wrapper.querySelectorAll('.topico, .FilesCapa');
    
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
});


// 3. LÓGICA DE FILMES ALEATÓRIOS (LOCAL STORAGE)
// ---------------------------------------------------------------------------
(function() {
    const shuffle = (array) => array.sort(() => Math.random() - 0.5);

    function aplicarFilmes(containerId, listaFilmes, storageKey) {
        const container = document.querySelector(containerId);
        if (!container) return;

        const divs = container.querySelectorAll(".FilesCapa .Films");
        if (divs.length === 0) return;

        const now = Date.now();
        const umDia = 24 * 60 * 60 * 1000;
        let saved = JSON.parse(localStorage.getItem(storageKey));

        if (!saved || now - saved.timestamp > umDia) {
            // CORREÇÃO: Removido o .slice() no momento de salvar.
            // Salvamos todos os filmes embaralhados para que nenhum "suma" do cache por 24h.
            const embaralhados = shuffle([...listaFilmes]).map(f => ({
                id: f.id || null, // Garante que itens sem ID não quebrem virando "undefined"
                bg: f.bg
            }));
            saved = { timestamp: now, filmes: embaralhados };
            localStorage.setItem(storageKey, JSON.stringify(saved));
        }

        divs.forEach((div, i) => {
            const filme = saved.filmes[i % saved.filmes.length];
            
            // CORREÇÃO: Só adiciona o data-id se ele existir e for válido
            if (filme.id && filme.id !== "undefined") {
                div.dataset.id = filme.id;
            } else {
                div.removeAttribute("data-id"); // Limpa sujeira caso exista
            }
            
            div.style.background = `url('${filme.bg}') center/cover no-repeat`;
        });
    }

    // DICA: Para que TODOS os filmes sejam clicáveis, você deve adicionar um "id" a todos eles!
    const filmesTop10 = [
        { id: "superman", bg: "assets/Superman2025.png" }, 
        { id: "esquadrao", bg: "assets/EsquadraoSuicidaV.png" },
        // Lembre-se de adicionar ids aqui também se quiser que eles redirecionem:
        { id: "batman_tdk", bg: "assets/BatmanTDK.png" }, 
        { id: "contador", bg: "assets/ContadorV.png" },
        { id: "godzilla_kong", bg: "assets/GodzillaVsKongNI.png" }, 
        { id: "the_batman", bg: "assets/TheBatman.png" },
        { id: "duna2", bg: "assets/Duna2.png" }, 
        { id: "blade_runner", bg: "assets/BladeRunner2049.png" },
        { id: "aranha2", bg: "assets/HomemAranha2.png" }, 
        { id: "miles", bg: "assets/MilesMorales2.png" }
    ];

    const filmesOscar = [
        { id: "superman", bg: "assets/Superman2025.png" }, 
        { id: "batman_tdk", bg: "assets/BatmanTDK.png" },
        { id: "contador", bg: "assets/ContadorV.png" }, 
        { id: "godzilla_kong", bg: "assets/GodzillaVsKongNI.png" },
        { id: "the_batman", bg: "assets/TheBatman.png" }, 
        { id: "duna2", bg: "assets/Duna2.png" }
    ];

    const seriesDestaque = [
        { id: "pacificador", bg: "assets/PacificadorPoster.png" },
        { id: "task", bg: "assets/TaskPoster.png" },
        { id: "friends", bg: "assets/FriendsPoster.png" }, 
        { id: "bigbang", bg: "assets/TheBigBangPoster.png" },
        { id: "casadragao", bg: "assets/CasaDragaoPoster.png" },
        { id: "pitt", bg: "assets/ThePittPoster.png" },
        { id: "got", bg: "assets/GotPoster.png" }, 
        { id: "pinguim", bg: "assets/PinguimPoster.png" }
    ];

    aplicarFilmes("#carousel-top10", filmesTop10, "filmes_top10");
    aplicarFilmes("#carousel-oscar", filmesOscar, "filmes_oscar");
    aplicarFilmes("#carousel-series", seriesDestaque, "series_destaque");
})();
// 4. EFEITOS DE OPACIDADE E FOCO (INTERSECTION OBSERVER)
// ---------------------------------------------------------------------------
const observerFoco = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const el = entry.target;
        const isVisible = entry.intersectionRatio >= 0.6;

        // Se for o wrapper do carrossel
        if (el.classList.contains('carousel-wrapper')) {
            el.classList.toggle('ativo', isVisible);
            const titulo = el.previousElementSibling;
            if (titulo && titulo.classList.contains('titulos')) {
                titulo.classList.toggle('ativo', isVisible);
            }
        }

        // Se for um item individual (blur)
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
    // CORREÇÃO: Adicionado ".Films". Assim, ele só detecta o clique nas capas da Home,
    // e não dispara acidentalmente quando você clica em algo na página Films.html
    const containerFilme = e.target.closest(".Films[data-id]");
    
    // ignora cliques em links ou botões
    if (!containerFilme || e.target.closest("a") || e.target.closest("button")) return;

    const filmeId = containerFilme.getAttribute("data-id");

    // CORREÇÃO: Validação estrita para evitar enviar "undefined" ou "null" na URL
    if (filmeId && filmeId !== "undefined" && filmeId !== "null") {
        window.location.href = `Films.html?id=${filmeId}`;
    }
});

// CONTROLE NA FILMS.HTML
document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) return;

    // 1. Removemos qualquer estilo de 'slider' que possa estar quebrando o layout
    const sliderFilms = document.querySelector("#slider-Films");
    if (sliderFilms) {
        sliderFilms.style.transform = "none";
        sliderFilms.style.display = "block"; // Desativa o flex do carrossel para não alinhar lado a lado
    }

    const filmes = document.querySelectorAll(".capaFilms");
    
    // 2. Esconde todos com força total
    filmes.forEach(f => {
        f.style.setProperty("display", "none", "important");
    });

    // 3. Pega o filme correto pelo ID
    const ativo = document.querySelector(`.capaFilms[data-id="${id}"]`);

    if (ativo) {
        ativo.style.setProperty("display", "flex", "important");
        console.log("Mostrando filme:", id);
    } else {
        // Caso o ID seja 'undefined' ou não exista, mostra o primeiro por segurança
        if(filmes[0]) filmes[0].style.display = "flex";
    }
});