import counterSource from './canvas-counter.tsx?raw'

export const canvasCounterFiles = {
  '/App.tsx': counterSource,
  '/styles.css': {
    hidden: true,
    code: `html {
  color-scheme: only light;
}

body {
  box-sizing: border-box;
  min-height: 100vh;
  display: grid;
  align-items: center;
  margin: 0;
  padding: clamp(16px, 7vw, 28px);
}

#root {
  width: 100%;
  max-width: 22rem;
  margin-inline: auto;
}`,
  },
}
