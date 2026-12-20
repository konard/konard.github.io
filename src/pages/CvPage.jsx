import { localized } from '../i18n/localizer.js';
import Select from '../components/Select';
import TargetEditor from '../cv/TargetEditor';
import { useTargets } from '../cv/useTargets';
import { lazy, Suspense, useEffect } from 'react';
import Layout from '../components/Layout';
import CvDocument from '../cv/CvDocument';
import { STYLES, STYLE_NAMES, buildCv, pdfPath } from '../cv/buildCv';
import { positions } from '../data/positions';
import { useLang } from '../i18n/prefs';
import { useQueryParam } from './query';
import './cv.css';

const Studio = lazy(() => import('../cv/Studio'));

const TEXT = {
  kicker: localized('m4d522dda41b0'),
  title: localized('editor_workspace'),
  lead: localized('cvLead'),
  position: localized('m47f68dc3bac4'),
  style: localized('mc2e42c394377'),
  pdf: localized('m63158e068cce'),
  print: localized('m52c14ff6c040'),
  experience: localized('m88c4a1b91fbe'),
};

/** /cv/?role=<position>&style=<style>&lang=<en|ru>: editable on arrival. The PDF builder requests the original layout explicitly. */
export default function CvPage() {
  const { lang, t } = useLang();
  const [standard, setStandard] = useQueryParam('standard', '0');
  const [roleParam, setRole] = useQueryParam('role', 'all');
  const [styleParam, setStyle] = useQueryParam('style', 'classic');
  const role = positions.some((p) => p.id === roleParam) ? roleParam : 'all';
  const style = STYLES.includes(styleParam) ? styleParam : 'classic';
  const { config, update, failed } = useTargets(role, style, lang);
  const cv = buildCv({ role, style, lang, config });

  useEffect(() => {
    // The browser uses the title as the file name of “Save as PDF”.
    const blocks = standard === '1' ? null : config.studio?.blocks;
    document.title = `${blocks?.name?.text || cv.name} — CV — ${blocks?.title?.text || cv.title}`;
  }, [cv, config.studio, standard]);

  return (
    <Layout page="cv">
      <header className="page-hero cv-hero" id="top">
        <p className="section__kicker">{t(TEXT.kicker)}</p>
        <h1 className="page-hero__title">{standard === '1' ? t(localized('cvStandard')) : t(TEXT.title)}</h1>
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
              {config.studio && standard !== '1' ? t(localized('cvDownloadStandard')) : t(TEXT.pdf)}
            </a>
          )}
          <button type="button" className="button" onClick={() => setStandard(standard === '1' ? '0' : '1')}>
            {standard === '1' ? t(localized('cvBack')) : t(localized('cvStandard'))}
          </button>
          {standard === '1' && (
            <button className="button" type="button" onClick={() => window.print()}>
              {t(TEXT.print)}
            </button>
          )}
          <a className="button" href={`/experience/${role === 'all' ? '' : `?role=${role}`}`}>
            {t(TEXT.experience)}
          </a>
        </form>
        <TargetEditor key={role + style + lang} lang={lang} config={config} update={update} />
        {failed && <p role="alert">{localized('cvSaveError')[lang]}</p>}
      </header>
      {standard !== '1' ? (
        <Suspense fallback={<p role="status">…</p>}>
          <Studio
            key={role + style + lang}
            cv={cv}
            config={config}
            update={update}
            showStandard={() => setStandard('1')}
          />
        </Suspense>
      ) : (
        <div className="cv-paper">
          <CvDocument cv={cv} />
        </div>
      )}
    </Layout>
  );
}
