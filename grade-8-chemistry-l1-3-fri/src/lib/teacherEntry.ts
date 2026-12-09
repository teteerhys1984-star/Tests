import { createContext, useContext } from "react";

/** مدخل منفصل لمنطقة المعلم — يضبطه App عند التركيب. */
export const TeacherEntryContext = createContext<() => void>(() => {});

export const useTeacherEntry = () => useContext(TeacherEntryContext);

export const TEACHER_PASSWORD = "somer173";
