import { useEffect, useState } from "react";
import Student from "./components/Student";
import Teacher from "./components/Teacher";

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash.startsWith("#/teacher") ? <Teacher /> : <Student />;
}
