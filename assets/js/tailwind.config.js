/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // এখানে আপনার ইচ্ছমতো নাম দিতে পারেন, যেমন: 'bangla'
        bangla: ['"Tiro Bangla"', 'serif'],
        noto: ['"Noto Sans Bengali"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}