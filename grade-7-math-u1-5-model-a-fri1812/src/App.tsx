import { useEffect, useState } from "react";
import Student from "./components/Student";
import Teacher from "./components/Teacher";

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const f = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return route.startsWith("#/teacher") ? <Teacher /> : <Student />;
}
