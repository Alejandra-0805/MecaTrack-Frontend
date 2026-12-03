import { USE_MOCKS } from "@/lib/config";
import type { CoursesGateway } from "@/interfaces/gateway.interface";
import { apiGateway } from "./api/courses.gateway";
import { mockGateway } from "./mock/courses.gateway";

export const coursesService: CoursesGateway = USE_MOCKS ? mockGateway : apiGateway;
