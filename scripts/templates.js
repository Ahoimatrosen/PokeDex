//template für die pokemon-karten
function getPokemonCardTemplate(pokemonInfo) {
    return `
        <button data-id="card" onclick="fillPokemonDetails(${pokemonInfo.id})"
            data-bs-toggle="modal" data-bs-target="#exampleModal" aria-controls="offcanvasRight"
            id="pokemon${pokemonInfo.id}" class="card m-3 ${pokemonInfo.types[0].type.name}-type-background" >
            <header class="d-flex justify-content-between card-background">
                <h4 class="mt-2 mb-0">${capitalizeFirstLetter(pokemonInfo.name)}</h4>
                <h4 class="mt-2 mb-0">#${pokemonInfo.id}</h4>
            </header>
            <div class="card-body">    
                <img data-id="card-image"
                    src="${pokemonInfo.sprites.other["official-artwork"].front_default}" 
                    class="card-img mt-4 mb-4" 
                        alt="${pokemonInfo.name}" 
                />
            </div>
            <footer class="card-background"> 
                <div class="d-flex justify-content-around" id="types-list${pokemonInfo.id}"></div>
            </footer>
        </button>    
    `;
}

//template für die liste mit pokemontypen
function getTypesListTemplate(pokemonType) {
    return `
        <img class="rounded-circle" src="${pokemonType.sprites["generation-ix"].champions["symbol_icon"]}" alt="pokemon-type-symbol">
    `;
}

//template für die base-stats
function getBaseStatTableTemplate(baseStat) {
    return `
    
    <tr class="w-100">
        <th>${baseStat.stat.name.toUpperCase()}</th>
        <td class="w-50">
            <div class="progress w-100" role="progressbar" aria-label="Example with label" aria-valuenow="0" aria-valuemin="0" aria-valuemax="255">
                <div class="progress-bar" style="width: ${(baseStat.base_stat / 255) * 100}%">${baseStat.base_stat}</div>
            </div>
        </td>
    </tr>

    `;
}

//template für die tabelle mit generellen informationen zu einem pokemon
function getGeneralTableTemplate(currentPokemon) {
    return `
    
    <tr>
        <th><h4>Types:</h4></th>
        <td id="details-types" class="d-flex w-100"></td>
    </tr>

    <tr>
    
        <th><h4>Height:</h4></th>
        <td><h4>${currentPokemon.height / 10} m</h4></td>
    </tr>
    <tr>
        <th><h4>Weight:</h4></th>
        <td><h4>${currentPokemon.weight / 10} kg</h4></td>
    </tr>
    <tr>
        <th class="d-flex"><h4>Abilities:</h4></th>
        <td>
            <ul id="details-abilities" class="details-abilities">

            </ul>
        </td>
    </tr>
    
    
    `;
}

//template für pokemontypen in der detail-karte
function getPokemonTypesInDetailsTemplate(pokemonTypeInDetails) {
    return `
    <img src="${pokemonTypeInDetails.sprites["generation-viii"]["brilliant-diamond-shining-pearl"].name_icon}" class="p-1 detail-types-img" alt="type-img">
    
    `;
}

//template für die pokemon-fähigkeiten in der detail-karte
function getPokemonAbilitiesInDetailsTemplate(ability) {
    return `


    <li class="ability-box">
        <h5>${capitalizeFirstLetter(ability.ability.name)}</h5>
    </li>

    `;
}

function getEvolutionContainerTemplate(evolutionPokemonData) {
    return `

    <img src="${evolutionPokemonData.sprites.other["official-artwork"].front_default}" alt="">

    
    `;
}

function getOffcanvasIdAreaTemplate(currentPokemon) {
    return `
    <button data-id="prev-button" id="offcanvas-previous-button" onclick="previousPokemon(${currentPokemon.id})" class="arrow-button">
        <img src="./img/left-arrow.svg" alt="left-arrow" />
    </button>
    <h4 class="offcanvas-title pokemon-id-label">#${currentPokemon.id}</h4>
    <button data-id="next-button" id="offcanvas-next-button" onclick="nextPokemon(${currentPokemon.id})" class="arrow-button">
        <img src="./img/right-arrow.svg" alt="right-arrow" />
    </button>
    `;
}
