import { resumes, statements } from './facts';
import { matchRequirements } from './match';
import { experience } from '../data/experience';
import { readOffer } from './importOffer';
import { zipSync, strToU8 } from 'fflate';

test('both public snapshots and the full site map to bilingual statements', () => {
  for (const resume of Object.values(resumes)) {
    expect(resume.jobs).toHaveLength(12);
    expect(resume.skills).toHaveLength(30);
    expect(resume.about).toHaveLength(17);
    for (const job of resume.jobs) {
      expect(job.tools).toBeTruthy();
      const employer = experience.find((item) => item.id === job.id);
      expect(job.end).toBe((employer.employment || employer).end || 'present');
      for (const line of job.descriptions.filter(
        (line) => !line.endsWith(':') || (!line.includes('проектов') && !line.includes('Demo projects')),
      )) {
        expect(statements.some((fact) => fact.job === job.id && fact.direct[resume.language] === line)).toBe(true);
      }
    }
  }
  expect(new Set(statements.map((f) => f.id)).size).toBe(statements.length);
  for (const fact of statements)
    for (const lang of ['en', 'ru']) {
      expect(fact.render(lang, 'direct')).toBe(fact.direct[lang]);
      expect(fact.render(lang, 'business')).toBeTruthy();
      expect(fact.render(lang, 'business')).not.toBe(fact.direct[lang]);
    }
  expect(statements.find((f) => f.direct.en.includes('Developing an adapter for the npm')).direct.ru).toContain('npm');
});

test('the kernel merges facts across sources and reports gaps without asserting them', async () => {
  const results = await matchRequirements('Golang, Postgres, K8s, ClickUp, COBOL', statements);
  expect(results.matched).toEqual(['Go', 'PostgreSQL', 'Kubernetes', 'clickup']);
  expect(results.missing).toEqual(['cobol']);
  expect(results.scores['kaiten.hh5']).toBeGreaterThan(0);
  expect(results.scores['evirma.site0']).toBeGreaterThan(0);
  expect((await matchRequirements('Автоматизация', statements)).matched).toContain('automation');
});

test('extracts plain text, Markdown, inert HTML and Word text across runs', async () => {
  const file = (name, text) => ({
    name,
    size: text.length,
    text: async () => text,
    arrayBuffer: async () => text.buffer,
  });
  for (const ext of ['txt', 'markdown', 'md']) expect(await readOffer(file('job.' + ext, '# Rust'))).toBe('# Rust');
  expect(await readOffer(file('job.HTML', '<script>bad()</script><p>Go &amp; Rust</p>'))).toBe('Go & Rust');
  const bytes = zipSync({
    'word/document.xml': strToU8(
      '<w:document xmlns:w="urn:test"><w:p><w:r><w:t>Ru</w:t></w:r><w:r><w:t>st</w:t></w:r></w:p></w:document>',
    ),
  });
  expect(await readOffer(file('job.docx', bytes))).toBe('Rust');
  await expect(readOffer(file('job.docx', new Uint8Array([0])))).rejects.toThrow();
  await expect(readOffer(file('empty.txt', ' '))).rejects.toThrow();
  await expect(readOffer({ size: 20000000, name: 'big.pdf' })).rejects.toThrow();
});
