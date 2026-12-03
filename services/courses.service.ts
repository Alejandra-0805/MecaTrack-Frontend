import { USE_MOCKS } from "@/lib/config";
import type { CoursesGateway } from "@/interfaces/gateway.interface";
import { apiGateway } from "./api/courses.gateway";
import { mockGateway } from "./mock/courses.gateway";

/** Punto único de acceso a los datos académicos: demo o backend según NEXT_PUBLIC_USE_MOCKS. */
export const coursesService: CoursesGateway = USE_MOCKS ? mockGateway : apiGateway;
