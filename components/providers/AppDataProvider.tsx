"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import type { Course } from "@/interfaces/course.interface";
import type { ParsedGradesSheet } from "@/interfaces/import.interface";
import type { Student } from "@/interfaces/student.interface";
import type { Teacher } from "@/interfaces/teacher.interface";
import * as coursesService from "@/services/courses.service";
import * as profileService from "@/services/profile.service";

interface AppDataContextValue {
  loading: boolean;
  loadError: string | null;
  courses: Course[];
  
  activeCourse: Course | null;
  setActiveCourseId: (id: string) => void;
  teacher: Teacher | null;
  updateTeacher: (patch: Partial<Teacher>) => Promise<void>;
  addStudent: (student: Student) => Promise<void>;
  updateStudent: (matricula: string, student: Student) => Promise<void>;
  importCourse: (parsed: ParsedGradesSheet) => Promise<Course>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);





export function AppDataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [teacher, setTeacher] = useState<Teacher | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([coursesService.getCourses(), profileService.getTeacher()])
      .then(([loadedCourses, loadedTeacher]) => {
        if (cancelled) return;
        setCourses(loadedCourses);
        setActiveId((current) => current ?? loadedCourses[0]?.id ?? null);
        setTeacher(loadedTeacher);
      })
      .catch(() => !cancelled && setLoadError("No pudimos cargar tus grupos. Intenta de nuevo."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeId) ?? courses[0] ?? null,
    [courses, activeId],
  );

  const updateTeacher = useCallback(async (patch: Partial<Teacher>) => {
    setTeacher(await profileService.updateTeacher(patch));
  }, []);

  const addStudent = useCallback(
    async (student: Student) => {
      if (!activeCourse) throw new Error("No hay un grupo activo.");
      setCourses(await coursesService.addStudent(activeCourse.id, student));
    },
    [activeCourse],
  );

  const updateStudent = useCallback(
    async (matricula: string, student: Student) => {
      if (!activeCourse) throw new Error("No hay un grupo activo.");
      setCourses(await coursesService.updateStudent(activeCourse.id, matricula, student));
    },
    [activeCourse],
  );

  const importCourse = useCallback(async (parsed: ParsedGradesSheet) => {
    const { courses: next, courseId } = await coursesService.importCourse(parsed);
    setCourses(next);
    setActiveId(courseId);
    return next.find((c) => c.id === courseId)!;
  }, []);

  const value = useMemo<AppDataContextValue>(
    () => ({
      loading,
      loadError,
      courses,
      activeCourse,
      setActiveCourseId: setActiveId,
      teacher,
      updateTeacher,
      addStudent,
      updateStudent,
      importCourse,
    }),
    [loading, loadError, courses, activeCourse, teacher, updateTeacher, addStudent, updateStudent, importCourse],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData debe usarse dentro de <AppDataProvider>.");
  return ctx;
}
