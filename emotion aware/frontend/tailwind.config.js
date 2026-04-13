/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#10212b",
        mist: "#eef3ec",
        coral: "#ff7b54",
        moss: "#3f7d58",
        sand: "#f3d9b1",
        slate: "#547792"
      },
      boxShadow: {
        float: "0 24px 60px rgba(16, 33, 43, 0.16)"
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["Trebuchet MS", "sans-serif"]
      }
    }
  },
  plugins: []
};
