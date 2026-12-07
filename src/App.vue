<script setup>
import { ref, computed, onMounted } from 'vue';

import CharacterCard from './components/CharacterCard.vue';
import CharacterDetail from './components/CharacterDetail.vue';
import CharacterForm from './components/CharacterForm.vue';
import CharacterGraph from './components/CharacterGraph.vue';
import TeamRules from './components/TeamRules.vue';
import FightArena from './components/FightArena.vue';

import {
    getInfo,
    getCharacters,
    getCharacter,
    createCharacter,
    replaceCharacter,
    updateCharacter,
    deleteCharacter,
    uploadPicture
} from './services/apiService.js';

const characters = ref([]);
const team = ref('');
const search = ref('');

const busy = ref(false);
const error = ref('');

const view = ref('list');
const selected = ref(null);

const filteredCharacters = computed(() => {
    return characters.value.filter(character =>
        character.name
            .toLowerCase()
            .includes(search.value.toLowerCase())
    );
});

async function run(action) {
    busy.value = true;
    error.value = '';

    try {
        await action();
    } catch (e) {
        error.value = e.message;
    } finally {
        busy.value = false;
    }
}

async function refreshCharacters() {
    characters.value = await getCharacters();
}

async function loadData() {
    await run(async () => {
        const [info, data] = await Promise.all([
            getInfo(),
            getCharacters()
        ]);

        team.value = info.team;
        characters.value = data;
    });
}

async function showCharacter(sub) {
    await run(async () => {
        selected.value = await getCharacter(sub);
        view.value = 'detail';
    });
}

function showCreateForm() {
    error.value = '';
    selected.value = null;
    view.value = 'form';
}

function showEditForm() {
    error.value = '';
    view.value = 'form';
}

function showList() {
    error.value = '';
    selected.value = null;
    view.value = 'list';
}

function cancelForm() {
    error.value = '';

    view.value = selected.value
        ? 'detail'
        : 'list';
}

async function saveCharacter(data, method) {
    const current = selected.value;

    if (
        current && method === 'PUT' &&
        current.picture &&
        !confirm('Le remplacement supprimera aussi l’image. Continuer ?')
    ) {
        return;
    }

    await run(async () => {
        let saved;

        if (!current) {
            saved = await createCharacter(data);

        } else if (method === 'PUT') {
            saved = await replaceCharacter(
                current.sub,
                data
            );

        } else {
            saved = await updateCharacter(
                current.sub,
                data
            );
        }

        selected.value = saved;
        view.value = 'detail';

        await refreshCharacters();
    });
}

async function removeCharacter() {
    if (!confirm(`Supprimer ${selected.value.name} ?`)) {
        return;
    }

    await run(async () => {
        await deleteCharacter(selected.value.sub);

        showList();

        await refreshCharacters();
    });
}

async function changePicture(file) {
    if (!file) {
        return;
    }

    await run(async () => {
        selected.value = await uploadPicture(
            selected.value.sub,
            file
        );

        await refreshCharacters();
    });
}

function openView(name) {
    error.value = '';
    selected.value = null;
    view.value = name;
}

onMounted(loadData);
</script>

<template>
    <main>
        <header>
            <h1>{{ team || 'Les personnages de la mythologie grecque' }}</h1>

            <p>{{ characters.length }} personnages</p>
        </header>

        <nav>
            <button
                :disabled="busy"
                @click="showList"
            >
                Personnages
            </button>

            <button
                :disabled="busy"
                @click="showCreateForm"
            >
                Nouveau personnage
            </button>

            <button
                :disabled="busy"
                @click="openView('graph')"
            >
                Graphe des relations
            </button>

            <button
                :disabled="busy"
                @click="openView('rules')"
            >
                Règles d'équipe
            </button>

            <button
                :disabled="busy"
                @click="openView('fight')"
            >
                Arène des combats
            </button>
        </nav>

        <p v-if="busy">Chargement...</p>

        <p v-if="error" class="error">
            {{ error }}
        </p>

        <section v-if="view === 'list'">
            <input
                v-model="search"
                type="search"
                placeholder="Rechercher un personnage..."
            />

            <div class="characters-grid">
                <div
                    v-for="character in filteredCharacters"
                    :key="character.sub"
                >
                    <CharacterCard :character="character" />

                    <button
                        :disabled="busy"
                        @click="showCharacter(character.sub)"
                    >
                        Consulter
                    </button>
                </div>
            </div>
        </section>

        <CharacterDetail
            v-else-if="view === 'detail' && selected"
            :key="selected.sub + (selected.picture || '')"
            :character="selected"
            :characters="characters"
            :busy="busy"
            @edit="showEditForm"
            @delete="removeCharacter"
            @picture="changePicture"
            @select="showCharacter"
        />

        <CharacterForm
            v-else-if="view === 'form'"
            :key="selected?.sub || 'new'"
            :character="selected"
            :characters="characters"
            :busy="busy"
            @save="saveCharacter"
            @cancel="cancelForm"
        />

        <CharacterGraph
            v-else-if="view === 'graph'"
            :characters="characters"
        />

        <TeamRules
            v-else-if="view === 'rules'"
            :characters="characters"
        />

        <FightArena
            v-else-if="view === 'fight'"
        />

    </main>
</template>

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    background: #f5f5f5;
    color: #222;
    font-family: Arial, sans-serif;
}

main {
    max-width: 1400px;
    margin: auto;
    padding: 32px;
}

nav {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 24px;
}

input,
select {
    width: 100%;
    padding: 12px;
    margin: 8px 0;
    border: 1px solid #ccc;
    border-radius: 8px;
}

button {
    padding: 10px 16px;
    margin: 4px 0;
    border: none;
    border-radius: 6px;
    background: #2563eb;
    color: white;
    cursor: pointer;
}

button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.characters-grid {
    display: grid;
    grid-template-columns: repeat(
        auto-fill,
        minmax(240px, 1fr)
    );
    gap: 20px;
}

.characters-grid button {
    width: 100%;
}

.error {
    padding: 12px;
    border-radius: 8px;
    background: #fee2e2;
    color: #991b1b;
}

.danger {
    background: #dc2626;
}
</style>