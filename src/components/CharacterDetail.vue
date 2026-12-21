<script setup>
import { ref } from 'vue';
import CharacterCard from './CharacterCard.vue';
import { relations } from '@e12110037/js-npmpackage/character-fields';

const props = defineProps({
    character: {
        type: Object,
        required: true
    },
    characters: {
        type: Array,
        required: true
    },
    busy: Boolean
});

const emit = defineEmits([
    'edit',
    'delete',
    'picture',
    'select'
]);

const picture = ref(null);

function findCharacter(sub) {
    return props.characters.find(
        character => character.sub === sub
    );
}
</script>

<template>
    <section class="character-detail">

        <CharacterCard :character="character" />

        <h2>Informations complémentaires</h2>

        <p>Prénom : {{ character.given_name || '—' }}</p>
        <p>Nom de famille : {{ character.family_name || '—' }}</p>
        <p>Identifiant : {{ character.sub }}</p>

        <h2>Relations</h2>

        <section
            v-for="(label, field) in relations"
            :key="field"
        >
            <h3>{{ label }}</h3>

            <p v-if="!character[field]?.length">
                Aucune relation
            </p>

            <ul v-else>
                <li
                    v-for="sub in character[field]"
                    :key="sub"
                >
                    <button
                        v-if="findCharacter(sub)"
                        :disabled="busy"
                        @click="emit('select', sub)"
                    >
                        {{ findCharacter(sub).name }}
                    </button>

                    <span v-else>
                        Personnage introuvable
                    </span>
                </li>
            </ul>
        </section>

        <h2>Image</h2>

        <form @submit.prevent="emit('picture', picture)">
            <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                @change="picture = $event.target.files[0]"
            />

            <button
                type="submit"
                :disabled="!picture || busy"
            >
                Mettre à jour l'image
            </button>
        </form>

        <div class="actions">
            <button
                :disabled="busy"
                @click="emit('edit')"
            >
                Modifier
            </button>

            <button
                class="danger"
                :disabled="busy"
                @click="emit('delete')"
            >
                Supprimer
            </button>
        </div>

    </section>
</template>

<style scoped>
.character-detail {
    max-width: 800px;
    margin: auto;
}

.actions {
    display: flex;
    gap: 12px;
    margin-top: 24px;
}

li {
    margin-bottom: 8px;
}
</style>

