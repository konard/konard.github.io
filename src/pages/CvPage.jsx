import Select from '../components/Select';
import TargetEditor from '../cv/TargetEditor';
import { useTargets } from '../cv/useTargets';
import { useEffect } from 'react';
import Layout from '../components/Layout';
import CvDocument from '../cv/CvDocument';
import { STYLES, STYLE_NAMES, buildCv, pdfPath } from '../cv/buildCv';
import { positions } from '../data/positions';
import { useLang } from '../i18n/prefs';
import { useQueryParam } from './query';
import './cv.css';

const TEXT = {
  kicker: { en: 'CV', ru: 'Резюме' },
  title: { en: 'Download CV', ru: 'Скачать резюме' },
  lead: {
    en: 'Choose an experience profile or keep the full record. Standard position PDFs fit two pages, or one in compact style. Adding target titles and synonyms can change the page count.',
    ru: 'Выберите профиль опыта или оставьте весь опыт. Стандартное резюме для должности занимает до двух страниц, компактное — одну. Добавление целевых должностей и синонимов может изменить число страниц.',
  },
  position: { en: 'Position', ru: 'Должность' },
  style: { en: 'Style', ru: 'Стиль' },
  pdf: { en: 'Download PDF', ru: 'Скачать PDF' },
  print: { en: 'Print / save as PDF', ru: 'Печать / сохранить в PDF' },
  experience: { en: 'Experience page', ru: 'Страница опыта' },
};

/** /cv/?role=<position>&style=<style>&lang=<en|ru>: a CV preview with its PDF. */
export default function CvPage() {
  const { lang, t } = useLang();
  const [roleParam, setRole] = useQueryParam('role', 'all');
  const [styleParam, setStyle] = useQueryParam('style', 'classic');
  const role = positions.some((p) => p.id === roleParam) ? roleParam : 'all';
  const style = STYLES.includes(styleParam) ? styleParam : 'classic';
  const { config, update, failed } = useTargets(role, style, lang);
  const cv = buildCv({ role, style, lang, config });

  useEffect(() => {
    // The browser uses the title as the file name of “Save as PDF”.
    document.title = `${cv.name} — CV — ${cv.title}`;
  }, [cv]);

  return (
    <Layout page="cv">
      <header className="page-hero cv-hero" id="top">
        <p className="section__kicker">{t(TEXT.kicker)}</p>
        <h1 className="page-hero__title">{t(TEXT.title)}</h1>
        <p className="page-hero__lead">{t(TEXT.lead)}</p>
        <form className="cv-toolbar" onSubmit={(event) => event.preventDefault()}>
          <label>
            {t(TEXT.position)}
            <Select value={role} onChange={(event) => setRole(event.target.value)}>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {t(p.name)}
                </option>
              ))}
            </Select>
          </label>
          <label>
            {t(TEXT.style)}
            <Select value={style} onChange={(event) => setStyle(event.target.value)}>
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {t(STYLE_NAMES[s])}
                </option>
              ))}
            </Select>
          </label>
          {!config.targets.length && (
            <a className="button button--primary" href={pdfPath({ role, style, lang })} download>
              {t(TEXT.pdf)}
            </a>
          )}
          <button className="button" type="button" onClick={() => window.print()}>
            {t(TEXT.print)}
          </button>
          <a className="button" href={`/experience/${role === 'all' ? '' : `?role=${role}`}`}>
            {t(TEXT.experience)}
          </a>
        </form>
        <TargetEditor key={role + style + lang} lang={lang} config={config} update={update} />
        {failed && <p role="alert">{lang === 'ru' ? 'Не удалось сохранить настройки' : 'Could not save settings'}</p>}
      </header>
      <div className="cv-paper">
        <CvDocument cv={cv} />
      </div>
    </Layout>
  );
}
