/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 🎨 Colores corporativos de Wiclatex
      colors: {
        wiclatex: {
          // Colores principales del logo
          blue: '#0097D8',      // Azul turquesa - Tecnología y confianza
          green: '#0FA958',     // Verde esmeralda - Sostenibilidad y crecimiento
          orange: '#F54A1B',    // Rojo naranja - Energía e innovación
          purple: '#2A145D',    // Morado oscuro - Elegancia y profesionalismo
          
          // Variantes de azul
          'blue-50': '#E6F5FC',
          'blue-100': '#CCE8F9',
          'blue-200': '#99D1F3',
          'blue-300': '#66BAED',
          'blue-400': '#33A3E7',
          'blue-500': '#0097D8',
          'blue-600': '#0079AD',
          'blue-700': '#005B82',
          'blue-800': '#003D57',
          'blue-900': '#001F2C',
          
          // Variantes de verde
          'green-50': '#E6F8EF',
          'green-100': '#CCF1DF',
          'green-200': '#99E3BF',
          'green-300': '#66D59F',
          'green-400': '#33C77F',
          'green-500': '#0FA958',
          'green-600': '#0C8747',
          'green-700': '#096535',
          'green-800': '#064324',
          'green-900': '#032212',
          
          // Variantes de naranja
          'orange-50': '#FEE9E4',
          'orange-100': '#FDD3C9',
          'orange-200': '#FBA793',
          'orange-300': '#F97B5D',
          'orange-400': '#F74F27',
          'orange-500': '#F54A1B',
          'orange-600': '#C43B16',
          'orange-700': '#932C10',
          'orange-800': '#621D0B',
          'orange-900': '#310F05',
          
          // Variantes de morado
          'purple-50': '#EAE6F0',
          'purple-100': '#D5CDE1',
          'purple-200': '#AB9BC3',
          'purple-300': '#8169A5',
          'purple-400': '#573787',
          'purple-500': '#2A145D',
          'purple-600': '#22104A',
          'purple-700': '#190C38',
          'purple-800': '#110825',
          'purple-900': '#080412',
        },
      },
      
      // Gradientes corporativos
      backgroundImage: {
        'gradient-wiclatex-primary': 'linear-gradient(135deg, #0097D8 0%, #0FA958 100%)',
        'gradient-wiclatex-secondary': 'linear-gradient(135deg, #F54A1B 0%, #0097D8 100%)',
        'gradient-wiclatex-hero': 'linear-gradient(135deg, #2A145D 0%, #0097D8 50%, #0FA958 100%)',
        'gradient-wiclatex-dark': 'linear-gradient(180deg, #2A145D 0%, #1F1047 100%)',
      },
      
      // Animaciones
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      
      // Box shadows con colores corporativos
      boxShadow: {
        'wiclatex-blue': '0 0 20px rgba(0, 151, 216, 0.4)',
        'wiclatex-green': '0 0 20px rgba(15, 169, 88, 0.4)',
        'wiclatex-orange': '0 0 20px rgba(245, 74, 27, 0.4)',
        'wiclatex-purple': '0 0 20px rgba(42, 20, 93, 0.4)',
      },
    },
  },
  plugins: [],
}
