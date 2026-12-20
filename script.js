let offset = 0;
let allPokemon = [];

async function init() {
    const pokemonList = await getPokemonList(offset);
    const pokemonInfoList = await getPokemonInfoList(pokemonList);
    const singlePokemonTypes = await getSinglePokemonTypes(pokemonInfoList);
    savePokemonInfo(pokemonInfoList);
    renderPokemonInfo(pokemonInfoList);
}

async function getPokemonList(offset) {
    let POKE_API_POKEMON = `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=20`;
    let pokemonListResponse = await fetch(POKE_API_POKEMON);
    let pokemonListResponseJson = await pokemonListResponse.json();
    return pokemonListResponseJson.results;
}

async function getPokemonInfoList(pokemonList) {
    const pokemonPromises = [];
    for (let indexPokemonList = 0; indexPokemonList < pokemonList.length; indexPokemonList++) {
        const pokemon = pokemonList[indexPokemonList];
        pokemonPromises.push(fetch(pokemon.url).then((pokemonResponse) => pokemonResponse.json()));
    }
    return await Promise.all(pokemonPromises);
}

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

function setLoadingState(isLoading) {
    const loadingScreenRef = document.getElementById("loading-screen");
    const loadMoreButtonRef = document.getElementById("load-more-button");

    if (loadingScreenRef) {
        loadingScreenRef.classList.toggle("d-none", !isLoading);
    }
    if (loadMoreButtonRef) {
        loadMoreButtonRef.disabled = isLoading;
    }
}

async function loadMorePokemon() {
    setLoadingState(true);
    document.getElementById("not-found-text").classList.add("d-none");
    try {
        offset = offset + 20;
        const nextPokemonList = await getPokemonList(offset);
        const nextPokemonInfoList = await getPokemonInfoList(nextPokemonList);
        await getSinglePokemonTypes(nextPokemonInfoList);
        savePokemonInfo(nextPokemonInfoList);
        renderPokemonInfo(nextPokemonInfoList);
    } finally {
        setLoadingState(false);
    }
}

function renderPokemonInfo(pokemonInfoList) {
    const pokemonCardRef = document.getElementById("pokemon-card");
    let html = "";
    for (let indexPokemonInfoList = 0; indexPokemonInfoList < pokemonInfoList.length; indexPokemonInfoList++) {
        html += getPokemonCardTemplate(pokemonInfoList[indexPokemonInfoList]);
    }
    pokemonCardRef.innerHTML += html;
    for (let indexPokemonInfoList = 0; indexPokemonInfoList < pokemonInfoList.length; indexPokemonInfoList++) {
        renderPokemonTypes(pokemonInfoList[indexPokemonInfoList]);
    }
}

function renderPokemonTypes(pokemonInfo) {
    for (let indexPokemonTypes = 0; indexPokemonTypes < pokemonInfo.singlePokemonType.length; indexPokemonTypes++) {
        const pokemonTypesListRef = document.getElementById("types-list" + pokemonInfo.id);
        const pokemonType = pokemonInfo.singlePokemonType[indexPokemonTypes];
        pokemonTypesListRef.innerHTML += getTypesListTemplate(pokemonType);
    }
}

async function fillPokemonDetails(pokemonId) {
    const currentPokemon = allPokemon.find((pokemon) => pokemon.id === pokemonId);
    renderAllPokemonDetails(currentPokemon);
}

function savePokemonInfo(infoList) {
    for (let indexAllPokemon = 0; indexAllPokemon < infoList.length; indexAllPokemon++) {
        const info = infoList[indexAllPokemon];

        allPokemon.push(info);
    }
}

function renderPokemonDetailsTypesInGeneralTable(currentPokemon) {
    document.getElementById("details-types").innerHTML = "";
    for (let indexPokemonTypesInDetails = 0; indexPokemonTypesInDetails < currentPokemon.singlePokemonType.length; indexPokemonTypesInDetails++) {
        const pokemonTypeInDetails = currentPokemon.singlePokemonType[indexPokemonTypesInDetails];
        document.getElementById("details-types").innerHTML += getPokemonTypesInDetailsTemplate(pokemonTypeInDetails);
    }
}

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

async function fetchEvolutionChainInfo(currentPokemon) {
    if (!currentPokemon.evolutionChainInfo) {
        let speciesResponse = await fetch(currentPokemon.species.url);
        let speciesResponseJson = await speciesResponse.json();
        let evolutionChainResponse = await fetch(speciesResponseJson.evolution_chain.url);
        let evolutionChainResponseJson = await evolutionChainResponse.json();
        currentPokemon.evolutionChainInfo = evolutionChainResponseJson;
    }
    return currentPokemon.evolutionChainInfo;
}

function collectEvolutionChainList(evolutionChainInfo) {
    let evolutionChainList = [];
    let currentEvolutionStage = evolutionChainInfo.chain;
    while (currentEvolutionStage.evolves_to.length > 0) {
        evolutionChainList.push(currentEvolutionStage.species.name);
        currentEvolutionStage = currentEvolutionStage.evolves_to[0];
    }
    evolutionChainList.push(currentEvolutionStage.species.name);
    return evolutionChainList;
}

async function renderPokemonDetailsEvolution(currentPokemon) {
    const evolutionChainInfo = await fetchEvolutionChainInfo(currentPokemon);
    const evolutionChainList = collectEvolutionChainList(evolutionChainInfo);
    document.getElementById("evolution-container").innerHTML = "";
    for (let indexEvolutionChain = 0; indexEvolutionChain < evolutionChainList.length; indexEvolutionChain++) {
        const evolutionStageName = evolutionChainList[indexEvolutionChain];
        const evolutionPokemonData = await getPokemonDetailsEvolutionData(evolutionStageName);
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
        targetPokemon = await fetchAndCachePokemonById(targetId);
    }
    if (!targetPokemon) {
        return;
    }
    renderAllPokemonDetails(targetPokemon);
}

function renderAllPokemonDetails(pokemon) {
    renderPokemonDetailsHeader(pokemon);
    renderPokemonDetailsGeneralTable(pokemon);
    renderPokemonDetailsTypesInGeneralTable(pokemon);
    renderPokemonDetailsAbilitiesInGeneralTable(pokemon);
    renderPokemonDetailsBaseStats(pokemon);
    renderPokemonDetailsEvolution(pokemon);
}

async function fetchAndCachePokemonById(targetId) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${targetId}`);
    if (!response.ok) {
        return null;
    }
    const targetPokemon = await response.json();
    const typePromises = targetPokemon.types.map((t) => fetch(t.type.url).then((res) => res.json()));
    targetPokemon.singlePokemonType = await Promise.all(typePromises);
    allPokemon.push(targetPokemon);
    return targetPokemon;
}

function searchPokemon() {
    const searchInputRef = document.getElementById("search-input");
    const searchedPokemon = searchInputRef.value.trim().toLowerCase();
    const pokemonCardRef = document.getElementById("pokemon-card");
    const notFoundTextRef = document.getElementById("not-found-text");

    if (!canSearchPokemon(searchedPokemon, notFoundTextRef, pokemonCardRef)) return;

    const matches = filterMatchedPokemon(searchedPokemon, pokemonCardRef, notFoundTextRef, searchInputRef);
    if (!matches) return;

    renderSearchedPokemon(notFoundTextRef, searchInputRef, matches);
}

function triggerSearchPokemon(event) {
    if (event.key === "Enter") searchPokemon();
}

function canSearchPokemon(searchedPokemon, notFoundTextRef, pokemonCardRef) {
    if (searchedPokemon.length === 0) {
        notFoundTextRef.classList.add("d-none");
        pokemonCardRef.innerHTML = "";
        renderPokemonInfo(allPokemon);
        return false;
    }
    return searchedPokemon.length >= 3;
}

function filterMatchedPokemon(searchedPokemon, pokemonCardRef, notFoundTextRef, searchInputRef) {
    const matches = allPokemon.filter((pokemon) => pokemon.name.toLowerCase().includes(searchedPokemon));
    pokemonCardRef.innerHTML = "";
    if (matches.length === 0) {
        notFoundTextRef.classList.remove("d-none");
        searchInputRef.value = "";
        return null;
    }
    return matches;
}

function renderSearchedPokemon(notFoundTextRef, searchInputRef, matches) {
    notFoundTextRef.classList.add("d-none");
    renderPokemonInfo(matches);
    searchInputRef.value = "";
}

function reloadPokemon() {
    setLoadingState(true);
    try {
        const pokemonCardRef = document.getElementById("pokemon-card");
        const notFoundTextRef = document.getElementById("not-found-text");
        const searchInputRef = document.getElementById("search-input");
        pokemonCardRef.innerHTML = "";
        notFoundTextRef.classList.add("d-none");
        searchInputRef.value = "";
        renderPokemonInfo(allPokemon);
    } finally {
        setLoadingState(false);
    }
}
