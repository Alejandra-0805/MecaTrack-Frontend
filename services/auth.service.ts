import { USE_MOCKS } from "@/lib/config";
import * as apiAuth from "./api/auth";
import * as mockAuth from "./mock/auth";

const impl = USE_MOCKS ? mockAuth : apiAuth;
export const login = impl.login;
export const register = impl.register;
