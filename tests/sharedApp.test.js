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

import {
    SharedApp
} from '@e12110037/js-npmpackage/vue';

import {
    createApiClient
} from '@e12110037/js-npmpackage/api-client';

enableAutoUnmount(afterEach);

afterEach(() => {
    vi.unstubAllGlobals();
});

test('Le paquet privé fournit une application fonctionnelle', async () => {
    const fetchMock = vi.fn(async url => {
        if (url === '/api/info') {
            return Response.json({
                team: 'Les uniques LYuuss'
            });
        }

        if (url === '/api/characters') {
            return Response.json([
                {
                    sub: 'achille',
                    name: 'Achille',
                    is_deity: false,
                    strength: 60,
                    beauty: 45,
                    politics: 30,
                    vitality: 55
                }
            ]);
        }

        if (url === '/api/check_rules') {
            return Response.json({ sum: 190 });
        }

        return new Response(null, { status: 404 });
    });

    vi.stubGlobal('fetch', fetchMock);

    const wrapper = mount(SharedApp, {
        props: {
            api: createApiClient('/api')
        }
    });

    await flushPromises();

    expect(wrapper.text()).toContain('Les uniques LYuuss');
    expect(wrapper.text()).toContain('Achille');

    const rulesButton = wrapper
        .findAll('button')
        .find(button => button.text() === "Règles d'équipe");

    await rulesButton.trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('190 / 4800');

    expect(fetchMock).toHaveBeenCalledWith(
        '/api/check_rules',
        { method: 'POST' }
    );
});
