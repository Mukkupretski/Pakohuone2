import React, { useEffect, useMemo, useState } from "react";
import { APP_PASSWORD, MORSE_PASSWORD, MORSE_TEXT } from "./config";

const MORSE_CODE = {
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  0: "-----",
  1: ".----",
  2: "..---",
  3: "...--",
  4: "....-",
  5: ".....",
  6: "-....",
  7: "--...",
  8: "---..",
  9: "----.",
};

const MORSE_UNIT_MS = 300;
const LOOP_PAUSE_UNITS = 6;

function morseToTimeline(code) {
  if (!code) {
    return [false];
  }

  return [...code].flatMap((signal, index) => {
    const pulse = signal === "." ? [true] : [true, true, true];
    return index === code.length - 1 ? pulse : [...pulse, false];
  });
}

function Login({ expectedPassword, inputId = "password", onUnlock, placeholder = "SALASANA" }) {
  const [password, setPassword] = useState("");
  const [hasError, setHasError] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    if (password.toLowerCase() === expectedPassword) {
      onUnlock();
      return;
    }

    setHasError(true);
    setPassword("");
  }

  return (
    <main className="screen login-screen">
      <form className="login-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor={inputId}>
          Password
        </label>
        <input
          id={inputId}
          className={hasError ? "password-input password-input--error" : "password-input"}
          type="password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setHasError(false);
          }}
          placeholder={placeholder}
          autoComplete="off"
          autoFocus
          aria-invalid={hasError}
        />
        <button className="unlock-button" type="submit">
          ENTER
        </button>
        <p className="login-message" aria-live="polite">
          {hasError ? "VÄÄRIN" : "\u00a0"}
        </p>
      </form>
    </main>
  );
}

function MapPage() {
  return (
    <main className="screen content-screen">
      <img className="map-image" src="/kartta2.png" alt="Escape room map" />
    </main>
  );
}

function MorsePage() {
  const timelines = useMemo(
    () =>
      [...MORSE_TEXT.toUpperCase()].map((character) => ({
        character,
        timeline: morseToTimeline(MORSE_CODE[character]),
      })),
    [],
  );
  const cycleLength =
    Math.max(...timelines.map(({ timeline }) => timeline.length), 1) + LOOP_PAUSE_UNITS;
  const [unit, setUnit] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUnit((currentUnit) => (currentUnit + 1) % cycleLength);
    }, MORSE_UNIT_MS);

    return () => window.clearInterval(timer);
  }, [cycleLength]);

  return (
    <main className="screen morse-screen">
      <div className="morse-grid" aria-label="Morse code lights">
        {timelines.map(({ character, timeline }, index) => {
          const isLit = timeline[unit] ?? false;

          return (
            <div
              className={isLit ? "morse-light morse-light--lit" : "morse-light"}
              key={`${character}-${index}`}
              role="img"
              aria-label={`Morse light ${index + 1}`}
            />
          );
        })}
      </div>
    </main>
  );
}

function Navigation({ activePage, onNavigate }) {
  return (
    <nav className="page-navigation" aria-label="Display selection">
      <button
        className={activePage === "map" ? "nav-button nav-button--active" : "nav-button"}
        type="button"
        onClick={() => onNavigate("map")}
        aria-label="Show map"
      >
        01
      </button>
      <button
        className={activePage === "morse" ? "nav-button nav-button--active" : "nav-button"}
        type="button"
        onClick={() => onNavigate("morse")}
        aria-label="Show Morse display"
      >
        02
      </button>
    </nav>
  );
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isMorseUnlocked, setIsMorseUnlocked] = useState(false);
  const [activePage, setActivePage] = useState("map");

  return (
    <div className="app">
      <div className="noise" aria-hidden="true" />

      {!isUnlocked ? (
        <Login expectedPassword={APP_PASSWORD} onUnlock={() => setIsUnlocked(true)} />
      ) : (
        <>
          {activePage === "map" ? (
            <MapPage />
          ) : isMorseUnlocked ? (
            <MorsePage />
          ) : (
            <Login
              expectedPassword={MORSE_PASSWORD}
              inputId="morse-password"
              onUnlock={() => setIsMorseUnlocked(true)}
              placeholder="PIN-KOODI"
            />
          )}
          <Navigation activePage={activePage} onNavigate={setActivePage} />
        </>
      )}
    </div>
  );
}
