/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Frosted Steel palette
        'fs-dark':   '#2E4A5F',   // dark steel blue
        'fs-mid':    '#4A6B8A',   // medium steel blue
        'fs-muted':  '#7A9BB5',   // muted blue-grey
        'fs-light':  '#C8DFF0',   // light ice blue
        'fs-frost':  '#F0F6FA',   // near-white frost

        // Aliases so existing bluvelle classes don't hard-crash
        'bluvelle-navy':   { 50:'#F0F6FA', 100:'#C8DFF0', 200:'#C8DFF0', 300:'#7A9BB5', 400:'#7A9BB5', 500:'#4A6B8A', 600:'#4A6B8A', 700:'#2E4A5F', 800:'#2E4A5F', 900:'#1C2F3D' },
        'bluvelle-indigo': { 400:'#7A9BB5', 500:'#4A6B8A', 600:'#2E4A5F' },
        'bluvelle-silver': { 100:'#F0F6FA', 200:'#F0F6FA', 300:'#C8DFF0', 400:'#C8DFF0' },
      }
    },
  },
  plugins: [],
}
