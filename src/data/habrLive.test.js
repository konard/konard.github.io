import { fetchHabrStatistics } from './habrLive';

it('sends the required article query type for company and author feeds', async () => {
  const types = [];
  await fetchHabrStatistics(async (url) => {
    const params = new URL(url).searchParams;
    const type = params.get('queryType');
    types.push(type);
    return {
      ok: type === (params.has('user') ? 'users' : 'companies'),
      status: 400,
      json: async () => ({ publicationIds: [] }),
    };
  });
  expect(types).toEqual(['companies', 'users']);
});
