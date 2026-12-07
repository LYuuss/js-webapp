<script setup>
defineProps({
    character: {
        type: Object,
        required: true
    }
});
</script>

<template>
    <article class="character-card">

        <img
            v-if="character.picture"
            :src="character.picture"
            :alt="character.name"
        />

        <h2>{{ character.name }}</h2>

        <span class="nature">
            {{ character.is_deity ? 'Divinité' : 'Humain' }}
        </span>

        <ul>
            <li>Force : {{ character.strength }}</li>
            <li>Beauté : {{ character.beauty }}</li>
            <li>Politique : {{ character.politics }}</li>
            <li>Vitalité : {{ character.vitality }}</li>
        </ul>

    </article>
</template>

<style scoped>
.character-card {
    padding: 20px;
    border: 1px solid #ddd;
    border-radius: 12px;
    background: white;
    color: #222;
}

.character-card img {
    width: 100%;
    height: 220px;
    object-fit: cover;
    border-radius: 8px;
}

.nature {
    color: #777;
}

ul {
    padding: 0;
    list-style: none;
    line-height: 1.8;
}
</style>

