import {
    test,
    expect,
    vi,
    beforeEach,
    afterEach
} from 'vitest';

import {
    getCharacters,
    createCharacter,
    updateCharacter,
    replaceCharacter,
    deleteCharacter,
    uploadPicture,
    checkRules,
    fight
} from '../src/services/apiService.js';

const fetchMock = vi.fn();

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json'
        }
    });
}

beforeEach(() => {
    fetchMock.mockReset();

    vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

test('getCharacters récupère les personnages', async () => {
    const characters = [
        { sub: 'achille', name: 'Achille' }
    ];

    fetchMock.mockResolvedValue(
        jsonResponse(characters)
    );

    const result = await getCharacters();

    expect(result).toEqual(characters);

    expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/\/characters$/),
        {}
    );
});

test.each([
    ['POST', createCharacter],
    ['PUT', data => replaceCharacter('achille', data)],
    ['PATCH', data => updateCharacter('achille', data)]
])('%s transmet les données au format JSON', async (method, action) => {
    const data = {
        name: 'Achille',
        strength: 50
    };

    fetchMock.mockResolvedValue(
        jsonResponse(data)
    );

    await action(data);

    expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/\/characters(\/achille)?$/),
        {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        }
    );
});

test('deleteCharacter accepte une réponse 204', async () => {
    fetchMock.mockResolvedValue(
        new Response(null, { status: 204 })
    );

    await expect(
        deleteCharacter('achille')
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/\/characters\/achille$/),
        { method: 'DELETE' }
    );
});

test('Une erreur HTTP est remontée à l’interface', async () => {
    fetchMock.mockResolvedValue(
        jsonResponse({
            error: 'Invalid character'
        }, 400)
    );

    await expect(
        getCharacters()
    ).rejects.toThrow('Invalid character');
});

test('uploadPicture transmet un formulaire multipart', async () => {
    const image = new File(
        ['image'],
        'achille.png',
        { type: 'image/png' }
    );

    fetchMock.mockResolvedValue(
        jsonResponse({ sub: 'achille' })
    );

    await uploadPicture('achille', image);

    const [url, options] = fetchMock.mock.calls[0];

    expect(url).toMatch(/\/characters\/achille$/);
    expect(options.method).toBe('PATCH');
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('picture').name).toBe('achille.png');
});

test('checkRules effectue une requête POST', async () => {
    fetchMock.mockResolvedValue(
        jsonResponse({ sum: 4800 })
    );

    expect(await checkRules()).toEqual({
        sum: 4800
    });

    expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/\/check_rules$/),
        { method: 'POST' }
    );
});

test('fight transmet les URL des deux équipes', async () => {
    const team1 = 'http://localhost:8080';
    const team2 = 'http://localhost:8082';

    fetchMock.mockResolvedValue(
        jsonResponse({ winner: 'team_1' })
    );

    await fight(team1, team2);

    expect(fetchMock).toHaveBeenCalledWith(
        expect.stringMatching(/\/fight$/),
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                team_1_base_url: team1,
                team_2_base_url: team2
            })
        }
    );
});

