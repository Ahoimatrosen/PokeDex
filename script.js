let offset = 0;
let allPokemon = [];

async function init() {
    const pokemonList = await getPokemonList(offset);
    const pokemonInfoList = await getPokemonInfoList(pokemonList);
    const singlePokemonTypes = await getSinglePokemonTypes(pokemonInfoList);
    savePokemonInfo(pokemonInfoList);
    renderPokemonInfo(pokemonInfoList);
    console.log(allPokemon);
}

// holt die Namen und URLs der Pokemon
async function getPokemonList(offset) {
    let POKE_API_POKEMON = `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=20`;
    let pokemonListResponse = await fetch(POKE_API_POKEMON);
    let pokemonListResponseJson = await pokemonListResponse.json();
    return pokemonListResponseJson.results;
}
// holt die Infos der einzelnen Pokemon
async function getPokemonInfoList(pokemonList) {
    const pokemonPromises = [];
    for (let indexPokemonList = 0; indexPokemonList < pokemonList.length; indexPokemonList++) {
        const pokemon = pokemonList[indexPokemonList];
        pokemonPromises.push(fetch(pokemon.url).then((pokemonResponse) => pokemonResponse.json()));
    }
    return await Promise.all(pokemonPromises);
}
// lädt die typen eines pokemons aus api
async function getSinglePokemonTypes(pokemonInfoList) {
    for (let indexPokemonInfoList = 0; indexPokemonInfoList < pokemonInfoList.length; indexPokemonInfoList++) {
        const singlePokemonTypePromises = [];
        const pokemonInfo = pokemonInfoList[indexPokemonInfoList];
        for (let indexSinglePokemonTypes = 0; indexSinglePokemonTypes < pokemonInfo.types.length; indexSinglePokemonTypes++) {
            const pokemonTypes = pokemonInfo.types[indexSinglePokemonTypes];
            singlePokemonTypePromises.push(fetch(pokemonTypes.type.url).then((pokemonTypeResponse) => pokemonTypeResponse.json()));
        }
        pokemonInfo.singlePokemonType = await Promise.all(singlePokemonTypePromises);
    }
}

// lädt 20 mehr Pokemon
async function loadMorePokemon() {
    offset = offset + 20;
    const nextPokemonList = await getPokemonList(offset);
    const nextPokemonInfoList = await getPokemonInfoList(nextPokemonList);
    const nextsinglePokemonTypes = await getSinglePokemonTypes(nextPokemonInfoList);
    savePokemonInfo(nextPokemonInfoList);

    renderPokemonInfo(nextPokemonInfoList);
}
// bildet Pokemonkarten ab
function renderPokemonInfo(pokemonInfoList) {
    for (let indexPokemonInfoList = 0; indexPokemonInfoList < pokemonInfoList.length; indexPokemonInfoList++) {
        const pokemonCardRef = document.getElementById("pokemon-card");
        const pokemonInfo = pokemonInfoList[indexPokemonInfoList];
        pokemonCardRef.innerHTML += getPokemonCardTemplate(pokemonInfo);
        renderPokemonTypes(pokemonInfo);
    }
}
//bildet typen eines pokemon ab
function renderPokemonTypes(pokemonInfo) {
    for (let indexPokemonTypes = 0; indexPokemonTypes < pokemonInfo.singlePokemonType.length; indexPokemonTypes++) {
        const pokemonTypesListRef = document.getElementById("types-list" + pokemonInfo.id);
        pokemonType = pokemonInfo.singlePokemonType[indexPokemonTypes];
        pokemonTypesListRef.innerHTML += getTypesListTemplate(pokemonType);
    }
}
//füllt die detail-karte mit informationen
async function fillPokemonDetails(pokemonId) {
    const currentPokemon = allPokemon.find((pokemon) => pokemon.id === pokemonId);
    renderPokemonDetailsHeader(currentPokemon);
    renderPokemonDetailsGeneralTable(currentPokemon);
    renderPokemonDetailsTypesInGeneralTable(currentPokemon);
    renderPokemonDetailsAbilitiesInGeneralTable(currentPokemon);
    renderPokemonDetailsBaseStats(currentPokemon);
    renderPokemonDetailsEvolution(currentPokemon);
    console.log(currentPokemon);
}
// speichert informationen eines pokemon in einem globalen array
function savePokemonInfo(infoList) {
    for (let indexAllPokemon = 0; indexAllPokemon < infoList.length; indexAllPokemon++) {
        const info = infoList[indexAllPokemon];

        allPokemon.push(info);
    }
}
//bildet pokemontypen in der detail-karte ab
function renderPokemonDetailsTypesInGeneralTable(currentPokemon) {
    document.getElementById("details-types").innerHTML = "";
    for (let indexPokemonTypesInDetails = 0; indexPokemonTypesInDetails < currentPokemon.singlePokemonType.length; indexPokemonTypesInDetails++) {
        const pokemonTypeInDetails = currentPokemon.singlePokemonType[indexPokemonTypesInDetails];
        document.getElementById("details-types").innerHTML += getPokemonTypesInDetailsTemplate(pokemonTypeInDetails);
    }
}
//bildet pokemon-fähigkeiten in der detail-karte ab
function renderPokemonDetailsAbilitiesInGeneralTable(currentPokemon) {
    document.getElementById("details-abilities").innerHTML = "";
    for (let indexPokemonAbilitiesInDetails = 0; indexPokemonAbilitiesInDetails < currentPokemon.abilities.length; indexPokemonAbilitiesInDetails++) {
        const ability = currentPokemon.abilities[indexPokemonAbilitiesInDetails];
        document.getElementById("details-abilities").innerHTML += getPokemonAbilitiesInDetailsTemplate(ability);
    }
}

function renderPokemonDetailsHeader(currentPokemon) {
    document.getElementById("offcanvas-pokemon-name").innerHTML = capitalizeFirstLetter(currentPokemon.name);
    document.getElementById("offcanvas-id-area").innerHTML = getOffcanvasIdAreaTemplate(currentPokemon);
    document.getElementById("offcanvas-pokemon-id").innerHTML = "#" + currentPokemon.id;
    document.getElementById("offcanvas-pokemon-img").setAttribute("src", currentPokemon.sprites.other["official-artwork"].front_default);
    document.getElementById("offcanvas-header").setAttribute("class", currentPokemon.types[0].type.name + "-type-background");
}

function renderPokemonDetailsGeneralTable(currentPokemon) {
    document.getElementById("general-table").innerHTML = "";
    document.getElementById("general-table").innerHTML = getGeneralTableTemplate(currentPokemon);
}

function renderPokemonDetailsBaseStats(currentPokemon) {
    document.getElementById("base-stats-table").innerHTML = "";
    for (let indexBaseStats = 0; indexBaseStats < currentPokemon.stats.length; indexBaseStats++) {
        const baseStat = currentPokemon.stats[indexBaseStats];
        document.getElementById("base-stats-table").innerHTML += getBaseStatTableTemplate(baseStat);
    }
}

async function renderPokemonDetailsEvolution(currentPokemon) {
    let evolutionChainList = [];
    if (!currentPokemon.evolutionChainInfo) {
        let speciesResponse = await fetch(currentPokemon.species.url);
        let speciesResponseJson = await speciesResponse.json();
        let evolutionChainResponse = await fetch(speciesResponseJson.evolution_chain.url);
        let evolutionChainResponseJson = await evolutionChainResponse.json();
        currentPokemon.evolutionChainInfo = evolutionChainResponseJson;
    }
    let currentEvolutionStage = currentPokemon.evolutionChainInfo.chain;
    while (currentEvolutionStage.evolves_to.length > 0) {
        evolutionChainList.push(currentEvolutionStage.species.name);
        currentEvolutionStage = currentEvolutionStage.evolves_to[0];
    }
    evolutionChainList.push(currentEvolutionStage.species.name);
    document.getElementById("evolution-container").innerHTML = "";
    for (let indexEvolutionChain = 0; indexEvolutionChain < evolutionChainList.length; indexEvolutionChain++) {
        const evolutionStageName = evolutionChainList[indexEvolutionChain];
        evolutionPokemonData = await getPokemonDetailsEvolutionData(evolutionStageName);
        document.getElementById("evolution-container").innerHTML += getEvolutionContainerTemplate(evolutionPokemonData);
    }
}

async function getPokemonDetailsEvolutionData(evolutionPokemonName) {
    const foundPokemon = allPokemon.find((pokemon) => pokemon.name === evolutionPokemonName);
    if (foundPokemon) {
        return foundPokemon;
    } else {
        let pokemonEvolutionResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${evolutionPokemonName}`);
        let pokemonEvolutionResponseJson = await pokemonEvolutionResponse.json();
        return pokemonEvolutionResponseJson;
    }
}

function capitalizeFirstLetter(val) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

async function nextPokemon(currentId) {
    const targetId = currentId + 1;
    await showPokemonById(targetId);
}

async function previousPokemon(currentId) {
    if (currentId <= 1) {
        return;
    }
    const targetId = currentId - 1;
    await showPokemonById(targetId);
}

async function showPokemonById(targetId) {
    let targetPokemon = allPokemon.find((pokemon) => pokemon.id === targetId);

    if (!targetPokemon) {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${targetId}`);
        if (!response.ok) {
            return;
        }
        targetPokemon = await response.json();

        const typePromises = targetPokemon.types.map((t) => fetch(t.type.url).then((res) => res.json()));
        targetPokemon.singlePokemonType = await Promise.all(typePromises);
        allPokemon.push(targetPokemon);
    }

    renderPokemonDetailsHeader(targetPokemon);
    renderPokemonDetailsGeneralTable(targetPokemon);
    renderPokemonDetailsTypesInGeneralTable(targetPokemon);
    renderPokemonDetailsAbilitiesInGeneralTable(targetPokemon);
    renderPokemonDetailsBaseStats(targetPokemon);
    renderPokemonDetailsEvolution(targetPokemon);
}
