// @vitest-environment jsdom

import {
    test,
    expect,
    vi,
    afterEach
} from 'vitest';

import {
    mount,
    flushPromises,
    enableAutoUnmount
} from '@vue/test-utils';

import CharacterCard from '../src/components/CharacterCard.vue';
import CharacterForm from '../src/components/CharacterForm.vue';
import CharacterGraph from '../src/components/CharacterGraph.vue';
import TeamRules from '../src/components/TeamRules.vue';
import FightArena from '../src/components/FightArena.vue';

import {
    checkRules,
    fight
} from '../src/services/apiService.js';

import {
    renderGraph
} from '../src/lib/character_graph_lib.js';

vi.mock('../src/services/apiService.js', () => ({
    checkRules: vi.fn(),
    fight: vi.fn()
}));

vi.mock('../src/lib/character_graph_lib.js', () => ({
    renderGraph: vi.fn()
}));

enableAutoUnmount(afterEach);

afterEach(() => {
    vi.clearAllMocks();
});

function makeAchille(overrides = {}) {
    return {
        sub: 'achille',
        name: 'Achille',
        is_deity: false,
        strength: 60,
        beauty: 45,
        politics: 30,
        vitality: 55,
        ...overrides
    };
}

test('CharacterCard affiche les données du personnage', () => {
    const wrapper = mount(CharacterCard, {
        props: {
            character: makeAchille()
        }
    });

    expect(wrapper.text()).toContain('Achille');
    expect(wrapper.text()).toContain('Humain');
    expect(wrapper.text()).toContain('Force : 60');
});

test('CharacterForm permet plusieurs relations du même type', async () => {
    const wrapper = mount(CharacterForm, {
        props: {
            character: makeAchille(),
            characters: [
                makeAchille(),
                { sub: 'hector', name: 'Hector' },
                { sub: 'zeus', name: 'Zeus' }
            ]
        }
    });

    const fieldset = wrapper
        .findAll('fieldset')
        .find(field => field.text().includes('Rivalités'));

    const checkboxes = fieldset.findAll(
        'input[type="checkbox"]'
    );

    await checkboxes[0].setValue(true);
    await checkboxes[1].setValue(true);

    await wrapper.get('form').trigger('submit');

    const [data, method] = wrapper.emitted('save')[0];

    expect(data.hate_subs).toEqual([
        'hector',
        'zeus'
    ]);

    expect(method).toBe('PATCH');
});

test('CharacterForm adapte la limite des statistiques', async () => {
    const wrapper = mount(CharacterForm, {
        props: {
            character: makeAchille(),
            characters: []
        }
    });

    const strength = wrapper.get('input[type="number"]');

    expect(strength.attributes('max')).toBe('60');

    await wrapper.get('select').setValue('true');

    expect(strength.attributes('max')).toBe('100');
});

test('CharacterGraph arrête sa simulation au démontage', () => {
    const cleanup = vi.fn();

    renderGraph.mockReturnValue(cleanup);

    const characters = [makeAchille()];

    const wrapper = mount(CharacterGraph, {
        props: {
            characters
        }
    });

    expect(renderGraph).toHaveBeenCalledTimes(1);

    wrapper.unmount();

    expect(cleanup).toHaveBeenCalledTimes(1);
});

test('TeamRules affiche un budget conforme', async () => {
    checkRules.mockResolvedValue({
        sum: 4800
    });

    const wrapper = mount(TeamRules, {
        props: {
            characters: Array.from(
                { length: 20 },
                (_, i) => ({
                    sub: String(i),
                    is_deity: i >= 10
                })
            )
        }
    });

    await flushPromises();

    expect(wrapper.text()).toContain('4800 / 4800');
    expect(wrapper.text()).toContain('Budget conforme');
    expect(wrapper.text()).toContain('20 / 20');
});

test('FightArena affiche les neuf combats', async () => {
    const rules = {
        valid: true,
        humans: 10,
        deities: 10,
        sum: 4800,
        errors: []
    };

    fight.mockResolvedValue({
        status: 'completed',

        team_1: {
            name: 'Olympiens',
            duration_ms: 10,
            rules
        },

        team_2: {
            name: 'Titans',
            duration_ms: 20,
            rules
        },

        wins: {
            team_1: 9,
            team_2: 0,
            draws: 0
        },

        winner: 'team_1',

        matches: Array.from({ length: 9 }, (_, i) => ({
            round: i + 1,
            property: 'strength',

            team_1: {
                name: `Olympien ${i + 1}`,
                percentage: 60,
                duration_ms: 10,
                score: 6
            },

            team_2: {
                name: `Titan ${i + 1}`,
                percentage: 60,
                duration_ms: 20,
                score: 3
            },

            winner: 'team_1'
        }))
    });

    const wrapper = mount(FightArena);

    await wrapper.get('form').trigger('submit');

    await flushPromises();

    expect(wrapper.findAll('tbody tr')).toHaveLength(9);

    expect(wrapper.text()).toContain('Victoire');
    expect(wrapper.text()).toContain('Olympiens');
    expect(wrapper.text()).toContain('6.000000');
});

