// c:\Users\rafae\cineveodesktop\tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cineveo: {
          // Fundos
          main: '#141414',       // Preto Cinzento (Fundo Principal)
          deep: '#0f1014',       // Preto Profundo (Widgets/Sidebar)
          modal: '#1a1a1a',      // Cinza Escuro (Modais/Cards)
          
          // Destaques e Marca
          gold: '#ca8a04',       // Dourado/Mostarda (CTA, Bordas, Ícones)
          bright: '#eab308',     // Amarelo Vibrante (Brilho, Hover)
          
          // Tipografia
          white: '#FFFFFF',      // Branco (Texto Principal)
          gray: '#9ca3af',       // Cinza Médio (Metadados, Texto Secundário)
        }
      },
      // Opcional: Adicionar fontes padrão se desejar
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
