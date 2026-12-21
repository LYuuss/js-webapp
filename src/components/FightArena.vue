<script setup>
import { ref } from 'vue';

import { fight } from '../services/apiService.js';
import { statistics } from '@e12110037/js-npmpackage/character-fields';

const team1 = ref('http://localhost:8080');
const team2 = ref('http://localhost:8082');

const result = ref(null);
const loading = ref(false);
const error = ref('');

async function startFight() {
    loading.value = true;
    error.value = '';
    result.value = null;

    try {
        result.value = await fight(
            team1.value,
            team2.value
        );

    } catch (e) {
        error.value = e.message;

    } finally {
        loading.value = false;
    }
}

function formatNumber(value) {
    return value.toFixed(6);
}

function winnerLabel(winner) {
    if (!winner) {
        return 'Égalité';
    }

    return `${winner === 'team_1' ? 'Équipe 1' : 'Équipe 2'}
        — ${result.value[winner].name}`;
}
</script>

<template>
    <section>
        <h1>Arène des combats</h1>

        <form @submit.prevent="startFight">

            <label>
                Serveur de l'équipe 1

                <input
                    v-model="team1"
                    type="url"
                    required
                />
            </label>

            <label>
                Serveur de l'équipe 2

                <input
                    v-model="team2"
                    type="url"
                    required
                />
            </label>

            <button
                type="submit"
                :disabled="loading"
            >
                {{ loading ? 'Combat en cours...' : 'Lancer le combat' }}
            </button>
        </form>

        <p v-if="error" class="error">
            {{ error }}
        </p>

        <section v-if="result">

            <h2>Résultat de la bataille</h2>

            <div class="battle-summary">

                <article
                    v-for="(key, index) in ['team_1', 'team_2']"
                    :key="key"
                >
                    <h2>
                        Équipe {{ index + 1 }}
                        — {{ result[key].name }}
                    </h2>

                    <p>
                        Temps de réponse :
                        {{ formatNumber(result[key].duration_ms) }} ms
                    </p>

                    <p>
                        Humains : {{ result[key].rules.humans }}
                    </p>

                    <p>
                        Divinités : {{ result[key].rules.deities }}
                    </p>

                    <p>
                        Budget : {{ result[key].rules.sum }}
                    </p>

                    <p :class="{
                        valid: result[key].rules.valid,
                        invalid: !result[key].rules.valid
                    }">
                        {{ result[key].rules.valid
                            ? 'Équipe conforme'
                            : 'Équipe non conforme' }}
                    </p>

                    <ul v-if="!result[key].rules.valid">
                        <li
                            v-for="message in result[key].rules.errors"
                            :key="message"
                        >
                            {{ message }}
                        </li>
                    </ul>

                    <strong class="score">
                        {{ result.wins[key] }} victoires
                    </strong>
                </article>

            </div>

            <div class="battle-result">

                <h2 v-if="result.status === 'double_disqualification'">
                    Les deux équipes sont disqualifiées
                </h2>

                <h2 v-else-if="result.status === 'disqualification'">
                    Victoire par disqualification :
                    {{ winnerLabel(result.winner) }}
                </h2>

                <h2 v-else-if="result.winner">
                    Victoire de {{ winnerLabel(result.winner) }}
                </h2>

                <h2 v-else>
                    Égalité
                </h2>

            </div>

            <section v-if="result.matches.length">

                <h2>Détail des combats</h2>

                <p>Matchs nuls : {{ result.wins.draws }}</p>

                <div class="table-container">

                    <table>
                        <thead>
                            <tr>
                                <th>Match</th>
                                <th>Statistique</th>
                                <th>Personnage E1</th>
                                <th>Calcul E1</th>
                                <th>Personnage E2</th>
                                <th>Calcul E2</th>
                                <th>Vainqueur</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr
                                v-for="match in result.matches"
                                :key="match.round"
                            >
                                <td>{{ match.round }}</td>

                                <td>
                                    {{ statistics[match.property] }}
                                </td>

                                <td>{{ match.team_1.name }}</td>

                                <td>
                                    {{ match.team_1.percentage }}
                                    /
                                    {{ formatNumber(match.team_1.duration_ms) }}
                                    ≈
                                    {{ formatNumber(match.team_1.score) }}
                                </td>

                                <td>{{ match.team_2.name }}</td>

                                <td>
                                    {{ match.team_2.percentage }}
                                    /
                                    {{ formatNumber(match.team_2.duration_ms) }}
                                    ≈
                                    {{ formatNumber(match.team_2.score) }}
                                </td>

                                <td>
                                    {{ winnerLabel(match.winner) }}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                </div>

            </section>

        </section>

    </section>
</template>

<style scoped>
form {
    max-width: 700px;
    margin-bottom: 30px;
}

.battle-summary {
    display: grid;
    grid-template-columns: repeat(
        auto-fit,
        minmax(260px, 1fr)
    );
    gap: 20px;
}

article {
    background: white;
    border: 1px solid #ddd;
    border-radius: 12px;
    padding: 24px;
}

.score {
    font-size: 28px;
}

.valid {
    color: #16a34a;
}

.invalid {
    color: #dc2626;
}

.battle-result {
    text-align: center;
    background: #dbeafe;
    padding: 16px;
    margin: 24px 0;
    border-radius: 12px;
}

.table-container {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    background: white;
}

th,
td {
    padding: 14px;
    text-align: left;
    border-bottom: 1px solid #ddd;
}

th {
    background: #1e293b;
    color: white;
}

tr:hover {
    background: #f1f5f9;
}
</style>

