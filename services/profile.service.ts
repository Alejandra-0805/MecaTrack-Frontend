import { USE_MOCKS } from "@/lib/config";
import * as apiProfile from "./api/profile";
import * as mockProfile from "./mock/profile";

const impl = USE_MOCKS ? mockProfile : apiProfile;
export const getTeacher = impl.getTeacher;
export const updateTeacher = impl.updateTeacher;
