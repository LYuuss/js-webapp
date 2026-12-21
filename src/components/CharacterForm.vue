<script setup>
import { reactive, computed } from 'vue';

import {
    statistics,
    relations
} from '@e12110037/js-npmpackage/character-fields';

const props = defineProps({
    character: {
        type: Object,
        default: null
    },
    characters: {
        type: Array,
        required: true
    },
    busy: Boolean
});

const emit = defineEmits(['save', 'cancel']);

const form = reactive({
    name: props.character?.name ?? '',
    given_name: props.character?.given_name ?? '',
    family_name: props.character?.family_name ?? '',
    is_deity: props.character?.is_deity ?? false,

    strength: props.character?.strength ?? 0,
    beauty: props.character?.beauty ?? 0,
    politics: props.character?.politics ?? 0,
    vitality: props.character?.vitality ?? 0,

    parent_subs: [...(props.character?.parent_subs ?? [])],
    sibling_subs: [...(props.character?.sibling_subs ?? [])],
    love_subs: [...(props.character?.love_subs ?? [])],
    hate_subs: [...(props.character?.hate_subs ?? [])],
    tutelary_deity_subs: [
        ...(props.character?.tutelary_deity_subs ?? [])
    ]
});

const maxStat = computed(() => {
    return form.is_deity ? 100 : 60;
});

const availableCharacters = computed(() => {
    return props.characters.filter(
        character => character.sub !== props.character?.sub
    );
});

function submit(event) {
    const method = event.submitter?.value || 'PATCH';

    emit('save', {
        ...form
    }, method);
}
</script>

<template>
    <form class="character-form" @submit.prevent="submit">

        <h1>
            {{ character ? 'Modifier le personnage' : 'Nouveau personnage' }}
        </h1>

        <label>
            Nom
            <input v-model="form.name" required />
        </label>

        <label>
            Prénom
            <input v-model="form.given_name" />
        </label>

        <label>
            Nom de famille
            <input v-model="form.family_name" />
        </label>

        <label>
            Nature

            <select v-model="form.is_deity">
                <option :value="false">Humain</option>
                <option :value="true">Divinité</option>
            </select>
        </label>

        <h2>Statistiques</h2>

        <label
            v-for="(label, field) in statistics"
            :key="field"
        >
            {{ label }}

            <input
                v-model.number="form[field]"
                type="number"
                min="0"
                :max="maxStat"
                step="any"
                required
            />
        </label>

        <h2>Relations</h2>

        <fieldset
            v-for="(label, field) in relations"
            :key="field"
        >
            <legend>{{ label }}</legend>

            <div class="relation-grid">
                <label
                    v-for="candidate in availableCharacters"
                    :key="candidate.sub"
                >
                    <input
                        type="checkbox"
                        v-model="form[field]"
                        :value="candidate.sub"
                    />

                    {{ candidate.name }}
                </label>
            </div>
        </fieldset>

        <div class="actions">
            <button
                type="submit"
                value="PATCH"
                :disabled="busy"
            >
                {{ character ? 'Modifier' : 'Créer' }}
            </button>

            <button
                v-if="character"
                type="submit"
                value="PUT"
                :disabled="busy"
            >
                Remplacer intégralement
            </button>

            <button
                type="button"
                :disabled="busy"
                @click="emit('cancel')"
            >
                Annuler
            </button>
        </div>

    </form>
</template>

<style scoped>
.character-form {
    max-width: 800px;
    margin: auto;
}

label {
    display: block;
    margin-bottom: 12px;
}

fieldset {
    margin-bottom: 20px;
    border: 1px solid #ccc;
    border-radius: 8px;
}

.relation-grid {
    display: grid;
    grid-template-columns: repeat(
        auto-fill,
        minmax(150px, 1fr)
    );
    gap: 8px;
    padding: 12px;
}

.relation-grid input {
    width: auto;
    margin: 0 6px 0 0;
}

.actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}
</style>

