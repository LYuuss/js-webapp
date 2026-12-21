<script setup>
import {
    ref,
    onMounted,
    onBeforeUnmount,
    watch
} from 'vue';

import {
    renderGraph
} from '@e12110037/js-npmpackage/graph';

const props = defineProps({
    characters: {
        type: Array,
        required: true
    }
});

const container = ref(null);

let cleanup;

function draw() {
    cleanup?.();

    if (container.value) {
        cleanup = renderGraph(
            container.value,
            props.characters,
            1200,
            850
        );
    }
}

onMounted(draw);

watch(
    () => props.characters,
    draw,
    { flush: 'post' }
);

onBeforeUnmount(() => {
    cleanup?.();
});
</script>

<template>
    <section>
        <h1>Graphe des relations</h1>

        <p>
            Déplace les personnages et utilise la molette
            pour zoomer dans le graphe.
        </p>

        <div ref="container" class="graph-container"></div>
    </section>
</template>

<style scoped>
.graph-container {
    width: 100%;
    overflow: hidden;
    background: white;
    border: 1px solid #ddd;
    border-radius: 12px;
}
</style>

