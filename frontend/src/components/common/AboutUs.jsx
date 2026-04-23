import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../utils/api';

const AboutUs = () => {
  const { t } = useTranslation();
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadOfficers = async () => {
      try {
        const response = await api.get('/about/officers');
        if (isMounted) {
          setOfficers(Array.isArray(response.data?.officers) ? response.data.officers : []);
        }
      } catch (error) {
        if (isMounted) {
          setOfficers([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOfficers();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.2),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.14),_transparent_28%),linear-gradient(180deg,_#f7fff4_0%,_#edf7f1_46%,_#f8fafc_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.2),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_22%),linear-gradient(180deg,_#020617_0%,_#0f172a_48%,_#111827_100%)]">
      <div className="absolute left-[8%] top-16 h-48 w-48 rounded-full bg-emerald-200/50 blur-3xl dark:bg-emerald-500/12 float-soft" />
      <div className="absolute bottom-12 right-[10%] h-56 w-56 rounded-full bg-sky-200/45 blur-3xl dark:bg-sky-500/10 float-soft" />

      <div className="container relative mx-auto px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <section className="reveal-up">
          <span className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-emerald-800 shadow-sm backdrop-blur dark:border-emerald-900/60 dark:bg-slate-900/70 dark:text-emerald-200">
            {t('about.badge')}
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold text-slate-900 dark:text-white sm:text-5xl">
            {t('about.title')}
          </h1>
          <p className="mt-4 max-w-4xl text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
            {t('about.description')}
          </p>
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/70 surface-lift reveal-up reveal-delay-1">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">{t('about.highlights.market')}</p>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{t('about.highlights.marketText')}</p>
          </div>
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/70 surface-lift reveal-up reveal-delay-2">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-300">{t('about.highlights.transparency')}</p>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{t('about.highlights.transparencyText')}</p>
          </div>
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/70 surface-lift reveal-up reveal-delay-3">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300">{t('about.highlights.support')}</p>
            <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{t('about.highlights.supportText')}</p>
          </div>
        </section>

        <section className="mt-14 reveal-up">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">{t('about.officersTitle')}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t('about.officersSubtitle')}</p>
            </div>
            {!loading && (
              <div className="rounded-full border border-emerald-200 bg-white/85 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800 dark:border-emerald-900/60 dark:bg-slate-900/80 dark:text-emerald-200">
                {officers.length} {t('about.totalOfficers')}
              </div>
            )}
          </div>

          {loading ? (
            <div className="mt-6 rounded-3xl border border-emerald-100 bg-white/85 p-6 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300">
              {t('about.loading')}
            </div>
          ) : officers.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-emerald-100 bg-white/85 p-6 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-300">
              {t('about.noOfficers')}
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {officers.map((officer, index) => (
                <article
                  key={officer.id}
                  className={`rounded-[28px] border bg-white/88 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur dark:bg-slate-900/78 surface-lift reveal-up ${
                    index % 2 === 0
                      ? 'border-emerald-100 dark:border-emerald-900/40 md:translate-y-0'
                      : 'border-sky-100 dark:border-sky-900/40 md:translate-y-6'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                        {t('roles.karmachari')}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{officer.fullName}</h3>
                      <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        officer.isApproved
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/45 dark:text-emerald-200'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/45 dark:text-amber-200'
                      }`}>
                        {officer.isApproved ? t('messages.approved') : t('messages.pending')}
                      </p>
                    </div>
                    <div className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      index % 2 === 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/45 dark:text-emerald-200'
                        : 'bg-sky-100 text-sky-800 dark:bg-sky-950/45 dark:text-sky-200'
                    }`}>
                      APMC
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <p><span className="font-semibold">{t('auth.phone')}:</span> {officer.phone || '-'}</p>
                    <p><span className="font-semibold">{t('auth.email')}:</span> {officer.email || '-'}</p>
                    <p><span className="font-semibold">{t('auth.address')}:</span> {officer.address || t('about.notAvailable')}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AboutUs;
