import * as d3 from 'd3';

const relations = {
    parent_subs: '#3b82f6',
    sibling_subs: '#a855f7',
    love_subs: '#ec4899',
    hate_subs: '#ef4444',
    tutelary_deity_subs: '#16a34a'
};

const symmetricRelations = new Set([
    'sibling_subs',
    'love_subs',
    'hate_subs'
]);

export function buildGraph(characters) {
    const nodes = characters.map(character => ({
        id: character.sub,
        name: character.name,
        picture: character.picture,
        is_deity: character.is_deity
    }));

    const ids = new Set(nodes.map(node => node.id));
    const existingLinks = new Set();
    const links = [];

    for (const character of characters) {
        for (const type of Object.keys(relations)) {
            for (const target of character[type] ?? []) {
                if (!ids.has(target)) {
                    continue;
                }

                const directed = !symmetricRelations.has(type);

                const pair = directed
                    ? [character.sub, target]
                    : [character.sub, target].sort();

                const key = `${type}:${pair.join(':')}`;

                if (existingLinks.has(key)) {
                    continue;
                }

                existingLinks.add(key);

                links.push({
                    source: character.sub,
                    target,
                    type,
                    directed
                });
            }
        }
    }

    return { nodes, links };
}

export function renderGraph(
    container,
    characters,
    width = 1000,
    height = 750
) {
    const { nodes, links } = buildGraph(characters);

    const svg = d3.select(container)
        .append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .style('width', '100%');

    const graph = svg.append('g');

    const defs = svg.append('defs');

    for (const type of Object.keys(relations)) {
        if (symmetricRelations.has(type)) {
            continue;
        }

        defs.append('marker')
            .attr('id', `arrow-${type}`)
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 10)
            .attr('refY', 0)
            .attr('markerUnits', 'userSpaceOnUse')
            .attr('markerWidth', 10)
            .attr('markerHeight', 10)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5 L10,0 L0,5 Z')
            .attr('fill', relations[type]);
    }
    
    const link = graph.append('g')
        .selectAll('line')
        .data(links)
        .join('line')
        .attr('stroke', d => relations[d.type])
        .attr('stroke-width', 2)
        .attr('stroke-opacity', 0.7)
        .attr('marker-end', d =>
            d.directed ? `url(#arrow-${d.type})` : null
        );

    const node = graph.append('g')
        .selectAll('g')
        .data(nodes)
        .join('g');
    
    svg.call(
        d3.zoom()
            .scaleExtent([0.5, 3])
            .on('zoom', event => {
                graph.attr('transform', event.transform);
            })
    );
    node.append('circle')
        .attr('r', 25)
        .attr('fill', d => d.is_deity ? '#d97706' : '#2563eb');

    node.filter(d => d.picture)
        .append('image')
        .attr('href', d => d.picture)
        .attr('x', -20)
        .attr('y', -20)
        .attr('width', 40)
        .attr('height', 40);

    node.append('text')
        .text(d => d.name)
        .attr('text-anchor', 'middle')
        .attr('y', 40)
        .attr('font-size', 13);

    const simulation = d3.forceSimulation(nodes)
        .force(
            'link',
            d3.forceLink(links)
                .id(d => d.id)
                .distance(150)
        )
        .force('charge', d3.forceManyBody().strength(-400))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide(45));
    
    node.call(
        d3.drag()
            .on('start', (event, d) => {
                if (!event.active) {
                    simulation.alphaTarget(0.3).restart();
                }

                d.fx = d.x;
                d.fy = d.y;
            })
            .on('drag', (event, d) => {
                d.fx = Math.max(
                    margin,
                    Math.min(width - margin, event.x)
                );

                d.fy = Math.max(
                    margin,
                    Math.min(height - margin, event.y)
                );
            })
            .on('end', (event, d) => {
                if (!event.active) {
                    simulation.alphaTarget(0);
                }

                d.fx = null;
                d.fy = null;
            })
    );

    node.style('cursor', 'grab');

    const margin = 65;

    simulation.on('tick', () => {

        for (const n of nodes) {
            n.x = Math.max(margin, Math.min(width - margin, n.x));
            n.y = Math.max(margin, Math.min(height - margin, n.y));
        }

        link.each(function (d) {
            const dx = d.target.x - d.source.x;
            const dy = d.target.y - d.source.y;

            const distance = Math.hypot(dx, dy) || 1;
            const radius = 27;

            d3.select(this)
                .attr('x1', d.source.x + radius * dx / distance)
                .attr('y1', d.source.y + radius * dy / distance)
                .attr('x2', d.target.x - radius * dx / distance)
                .attr('y2', d.target.y - radius * dy / distance);
        });

        node.attr(
            'transform',
            d => `translate(${d.x}, ${d.y})`
        );
    });

    const labels = {
        parent_subs: 'Parenté',
        sibling_subs: 'Fratrie',
        love_subs: 'Amour',
        hate_subs: 'Haine',
        tutelary_deity_subs: 'Divinité tutélaire'
    };

    const legend = svg.append('g')
        .attr('transform', 'translate(20, 20)')
        .style('pointer-events', 'none');

    Object.entries(labels).forEach(([type, label], index) => {
        const item = legend.append('g')
            .attr('transform', `translate(0, ${index * 24})`);

        item.append('line')
            .attr('x1', 0)
            .attr('x2', 25)
            .attr('stroke', relations[type])
            .attr('stroke-width', 3);

        item.append('text')
            .attr('x', 35)
            .attr('y', 4)
            .attr('font-size', 13)
            .text(label);
    });

    return () => {
        simulation.stop();
        svg.remove();
    };
}