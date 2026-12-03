"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import type { AuthSession } from "@/interfaces/auth.interface";
import type { Course } from "@/interfaces/course.interface";
import type { CourseInput, FollowUpInput, ImportRequest, StudentDetail } from "@/interfaces/gateway.interface";
import type { RiskLevel, Student, StudentInput } from "@/interfaces/student.interface";
import type { Teacher } from "@/interfaces/teacher.interface";
import { USE_MOCKS } from "@/lib/config";
import { coursesService } from "@/services/courses.service";
import * as profileService from "@/services/profile.service";
import { clearSession, loadSession, saveSession } from "@/services/session.service";

interface AppDataContextValue {
  /** `true` cuando ya se revisó si hay una sesión guardada (evita parpadeos al recargar). */
  ready: boolean;
  session: AuthSession | null;
  startSession: (session: AuthSession) => void;
  logout: () => void;

  /** Carga inicial del perfil y la lista de grupos. */
  loading: boolean;
  /** Carga de alumnos/resúmenes del grupo activo. */
  courseLoading: boolean;
  loadError: string | null;
  courses: Course[];
  activeCourse: Course | null;
  setActiveCourseId: (id: string) => void;
  teacher: Teacher | null;
  updateTeacher: (patch: Partial<Teacher>) => Promise<void>;

  createCourse: (input: CourseInput) => Promise<void>;
  addStudent: (input: StudentInput) => Promise<void>;
  updateStudent: (student: Student, input: StudentInput) => Promise<void>;
  importFile: (request: ImportRequest) => Promise<void>;
  getStudentDetail: (idInscripcion: number) => Promise<StudentDetail>;
  sendAlert: (student: Student, alert: { nivel: RiskLevel; factor: string; recomendacion?: string }) => Promise<void>;
  registerFollowUp: (student: Student, input: FollowUpInput) => Promise<void>;
  registerReport: (student: Student | null, tipo: string) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

/**
 * Estado compartido de la app. Toda lectura/escritura pasa por `services/` (demo o backend).
 * En modo API los datos se piden por grupo: la lista trae «cascarones» y `loadDetails` los completa.
 */
export function AppDataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [courseLoading, setCourseLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [teacher, setTeacher] = useState<Teacher | null>(null);

  // 1) Recupera la sesión guardada (solo en el navegador).
  useEffect(() => {
    setSession(loadSession());
    setReady(true);
  }, []);

  const hasAccess = USE_MOCKS || !!session;

  // 2) Perfil + grupos del docente.
  useEffect(() => {
    if (!ready) return;
    if (!hasAccess) {
      setTeacher(null);
      setCourses([]);
      setActiveId(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    const idUsuario = session?.idUsuario ?? 0;
    Promise.all([profileService.getTeacher(idUsuario), coursesService.list(session)])
      .then(([loadedTeacher, loadedCourses]) => {
        if (cancelled) return;
        setTeacher(loadedTeacher);
        setCourses(loadedCourses);
        setActiveId((current) => (current && loadedCourses.some((c) => c.id === current) ? current : loadedCourses[0]?.id ?? null));
      })
      .catch((err) => !cancelled && setLoadError(err instanceof Error ? err.message : "No pudimos cargar tus datos."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [ready, hasAccess, session]);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === activeId) ?? courses[0] ?? null,
    [courses, activeId],
  );
  const activeKey = activeCourse?.id ?? null;
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);

  // 3) Alumnos y resúmenes del grupo activo.
  const hydrate = useCallback(async (course: Course) => {
    setCourseLoading(true);
    try {
      const full = await coursesService.loadDetails(course);
      setCourses((prev) => prev.map((c) => (c.id === full.id ? full : c)));
      setHydratedKey(full.id);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "No pudimos cargar el grupo.");
    } finally {
      setCourseLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeCourse && activeKey !== hydratedKey) void hydrate(activeCourse);
  }, [activeCourse, activeKey, hydratedKey, hydrate]);

  /** Vuelve a pedir lista y detalle del grupo (tras guardar cambios). */
  const refresh = useCallback(
    async (preferId?: string) => {
      const list = await coursesService.list(session);
      const target = list.find((c) => c.id === (preferId ?? activeKey)) ?? list[0] ?? null;
      setCourses(list);
      setActiveId(target?.id ?? null);
      if (target) {
        setCourseLoading(true);
        try {
          const full = await coursesService.loadDetails(target);
          setCourses((prev) => prev.map((c) => (c.id === full.id ? full : c)));
          setHydratedKey(full.id);
        } finally {
          setCourseLoading(false);
        }
      }
    },
    [session, activeKey],
  );

  const startSession = useCallback((next: AuthSession) => {
    saveSession(next);
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    setTeacher(null);
    setCourses([]);
    setActiveId(null);
    setHydratedKey(null);
  }, []);

  const requireCourse = () => {
    if (!activeCourse) throw new Error("No hay un grupo activo.");
    return activeCourse;
  };

  const value = useMemo<AppDataContextValue>(
    () => ({
      ready,
      session,
      startSession,
      logout,
      loading,
      courseLoading,
      loadError,
      courses,
      activeCourse,
      setActiveCourseId: setActiveId,
      teacher,
      updateTeacher: async (patch) => {
        if (!teacher) throw new Error("Perfil no disponible.");
        setTeacher(await profileService.updateTeacher(session?.idUsuario ?? 0, { ...teacher, ...patch }));
      },
      createCourse: async (input) => {
        const { courseId } = await coursesService.createCourse(input, session);
        await refresh(courseId);
      },
      addStudent: async (input) => {
        await coursesService.addStudent(requireCourse(), input);
        await refresh();
      },
      updateStudent: async (student, input) => {
        await coursesService.updateStudent(requireCourse(), student, input);
        await refresh();
      },
      importFile: async (request) => {
        const { courseId } = await coursesService.importFile(request, session);
        await refresh(courseId);
      },
      getStudentDetail: (idInscripcion) => coursesService.getStudentDetail(requireCourse(), idInscripcion),
      sendAlert: (student, alert) => coursesService.sendAlert(requireCourse(), student, alert, session),
      registerFollowUp: (student, input) => coursesService.registerFollowUp(student, input, session),
      registerReport: (student, tipo) => coursesService.registerReport(requireCourse(), student, tipo, session),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, session, startSession, logout, loading, courseLoading, loadError, courses, activeCourse, teacher, refresh],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData debe usarse dentro de <AppDataProvider>.");
  return ctx;
}
