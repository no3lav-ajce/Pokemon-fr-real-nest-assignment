// Initialize Lenis for smooth scrolling
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
})

function raf(time) {
  lenis.raf(time)
  requestAnimationFrame(raf)
}
requestAnimationFrame(raf)

// GSAP ScrollTrigger Integration with Lenis
gsap.registerPlugin(ScrollTrigger);

lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time)=>{
  lenis.raf(time * 1000)
})

gsap.ticker.lagSmoothing(0)

// Custom Cursor
const cursor = document.querySelector('.cursor');
const links = document.querySelectorAll('a, .btn-primary');

// Only show custom cursor on non-touch devices
if (window.matchMedia("(pointer: fine)").matches) {
  document.addEventListener('mousemove', (e) => {
    gsap.to(cursor, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.15,
      ease: "power2.out"
    });
  });

  const addHoverEvents = (elements) => {
    elements.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hover-link');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hover-link');
      });
    });
  };

  addHoverEvents(links);
  
  // Expose function globally to add events to dynamic elements
  window.addCursorHover = addHoverEvents;
} else {
  cursor.style.display = 'none';
}

// Initial Loading Animations
const tl = gsap.timeline();

tl.to('.glass-nav', {
  y: 0,
  opacity: 1,
  duration: 1.2,
  ease: "power3.out",
  delay: 0.2
})
.to('.hero-title', {
  y: 0,
  opacity: 1,
  duration: 1.5,
  ease: "power4.out"
}, "-=0.8")
.to('.hero-subtitle', {
  y: 0,
  opacity: 1,
  duration: 1.5,
  ease: "power4.out"
}, "-=1.2")
.to('.scroll-indicator', {
  opacity: 1,
  duration: 1
}, "-=1");

// Fetch Pokemon Data
// We will fetch 18 distinct, popular, or visually striking Pokemon for the best portfolio look
const POKEMON_IDS = [
  6,   // Charizard
  9,   // Blastoise
  3,   // Venusaur
  25,  // Pikachu
  94,  // Gengar
  130, // Gyarados
  143, // Snorlax
  149, // Dragonite
  150, // Mewtwo
  248, // Tyranitar
  249, // Lugia
  257, // Blaziken
  282, // Gardevoir
  384, // Rayquaza
  448, // Lucario
  445, // Garchomp
  658, // Greninja
  873  // Frosmoth
];

const grid = document.getElementById('pokemon-grid');

const typeColors = {
  normal: '#A8A77A',
  fire: '#EE8130',
  water: '#6390F0',
  electric: '#F7D02C',
  grass: '#7AC74C',
  ice: '#96D9D6',
  fighting: '#C22E28',
  poison: '#A33EA1',
  ground: '#E2BF65',
  flying: '#A98FF3',
  psychic: '#F95587',
  bug: '#A6B91A',
  rock: '#B6A136',
  ghost: '#735797',
  dragon: '#6F35FC',
  dark: '#705746',
  steel: '#B7B7CE',
  fairy: '#D685AD',
};

async function fetchPokemon() {
  try {
    const promises = POKEMON_IDS.map(id => fetch(`https://pokeapi.co/api/v2/pokemon/${id}`).then(res => res.json()));
    const pokemons = await Promise.all(promises);
    
    pokemons.forEach(pokemon => {
      createPokemonCard(pokemon);
    });
    
    // Animate cards on scroll after they are loaded
    // Small timeout to ensure DOM is updated
    setTimeout(() => {
      animateCards();
      if (window.addCursorHover) {
        const newCards = document.querySelectorAll('.poke-card');
        window.addCursorHover(newCards);
      }
      // Refresh ScrollTrigger after DOM changes
      ScrollTrigger.refresh();
    }, 100);
    
  } catch (error) {
    console.error("Error fetching Pokemon data:", error);
    grid.innerHTML = '<p style="color: red;">Failed to load Pokémon data.</p>';
  }
}

function createPokemonCard(pokemon) {
  const types = pokemon.types.map(t => t.type.name);
  const mainType = types[0];
  const color = typeColors[mainType] || '#ffffff';
  
  // Create Types HTML
  const typesHTML = types.map(type => 
    `<span class="poke-type" style="color: ${typeColors[type] || '#fff'}; border-color: ${typeColors[type] || '#fff'}">${type}</span>`
  ).join('');

  // Official artwork provides the best quality images
  const imgUrl = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;
  const idStr = pokemon.id.toString().padStart(3, '0');

  // We add an empty link to the card if needed, or just make the card interactive
  const cardHTML = `
    <div class="poke-img-container">
      <img src="${imgUrl}" alt="${pokemon.name}" class="poke-img" loading="lazy">
    </div>
    <div class="poke-info">
      <span class="poke-number">#${idStr}</span>
      <h3 class="poke-name">${pokemon.name}</h3>
      <div class="poke-types">${typesHTML}</div>
    </div>
  `;

  const card = document.createElement('a');
  card.href = "#";
  card.classList.add('poke-card');
  card.innerHTML = cardHTML;
  // Subtle glow based on type color
  card.style.boxShadow = `inset 0 0 50px rgba(255,255,255,0.01), 0 10px 40px ${color}15`;
  
  grid.appendChild(card);
}

function animateCards() {
  const cards = gsap.utils.toArray('.poke-card');
  
  cards.forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card,
        start: "top bottom-=50px", // when the top of the card hits 50px above the bottom of the viewport
        toggleActions: "play none none none"
      },
      y: 0,
      opacity: 1,
      duration: 1.2,
      ease: "power3.out"
    });
  });
}

// Init
fetchPokemon();
