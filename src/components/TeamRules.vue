<script setup>
import {
    ref,
    computed,
    onMounted
} from 'vue';

import {
    checkRules
} from '../services/apiService.js';

const props = defineProps({
    characters: {
        type: Array,
        required: true
    }
});

const sum = ref(null);
const loading = ref(false);
const error = ref('');

const humans = computed(() =>
    props.characters.filter(c => !c.is_deity).length
);

const deities = computed(() =>
    props.characters.filter(c => c.is_deity).length
);

async function verify() {
    loading.value = true;
    error.value = '';

    try {
        const result = await checkRules();
        sum.value = result.sum;

    } catch (e) {
        sum.value = null;
        error.value = e.message;

    } finally {
        loading.value = false;
    }
}

onMounted(verify);
</script>

<template>
    <section>
        <h1>Vérification de l'équipe</h1>

        <button
            :disabled="loading"
            @click="verify"
        >
            Vérifier les règles
        </button>

        <p v-if="loading">Vérification en cours...</p>

        <p v-if="error" class="error">
            {{ error }}
        </p>

        <div class="rules-grid">

            <article>
                <h3>Personnages</h3>

                <strong :class="{
                    valid: characters.length === 20,
                    invalid: characters.length !== 20
                }">
                    {{ characters.length }} / 20
                </strong>
            </article>

            <article>
                <h3>Humains</h3>

                <strong :class="{
                    valid: humans === 10,
                    invalid: humans !== 10
                }">
                    {{ humans }} / 10
                </strong>
            </article>

            <article>
                <h3>Divinités</h3>

                <strong :class="{
                    valid: deities === 10,
                    invalid: deities !== 10
                }">
                    {{ deities }} / 10
                </strong>
            </article>

            <article v-if="sum !== null">
                <h3>Budget de statistiques</h3>

                <strong :class="{
                    valid: sum === 4800,
                    invalid: sum !== 4800
                }">
                    {{ sum }} / 4800
                </strong>
            </article>

        </div>

        <p v-if="sum !== null">
            {{ sum === 4800
                ? 'Budget conforme'
                : 'Budget non conforme' }}
        </p>
    </section>
</template>

<style scoped>
.rules-grid {
    display: grid;
    grid-template-columns: repeat(
        auto-fit,
        minmax(200px, 1fr)
    );
    gap: 20px;
    margin-top: 24px;
}

article {
    padding: 24px;
    background: white;
    border: 1px solid #ddd;
    border-radius: 12px;
}

strong {
    font-size: 30px;
}

.valid {
    color: #16a34a;
}

.invalid {
    color: #dc2626;
}
</style>

