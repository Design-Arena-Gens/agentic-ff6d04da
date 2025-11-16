"use client";

import { useCallback, useMemo, useState } from 'react';
import styles from './page.module.css';
import ActionCanvas from './components/ActionCanvas';
import FilmGrain from './components/FilmGrain';

export default function Page() {
  const [triggerSignal, setTriggerSignal] = useState<number>(0);
  const onPowerUp = useCallback(() => setTriggerSignal(Date.now()), []);

  const subtitle = useMemo(() => {
    const phrases = [
      'Sharp lines. Film grain. Kinetic fury.',
      'A tribute to 90s battle anime.',
      'Feel the screen shake.'
    ];
    return phrases[(Math.floor(triggerSignal / 1000) % phrases.length + phrases.length) % phrases.length];
  }, [triggerSignal]);

  return (
    <main className={styles.stage}>
      <ActionCanvas triggerSignal={triggerSignal} />
      <FilmGrain />

      <div className={styles.hud}>
        <h1 className={styles.logo}>
          <span className={styles.logoTop}>HYPER</span>
          <span className={styles.logoBottom}>BATTLE</span>
        </h1>
        <p className={styles.tagline}>{subtitle}</p>
        <button className={styles.powerBtn} onClick={onPowerUp} aria-label="Power Up">POWER UP</button>
      </div>

      <footer className={styles.footer}>
        <span>DBZ-inspired homage. No assets, just code.</span>
      </footer>
    </main>
  );
}
