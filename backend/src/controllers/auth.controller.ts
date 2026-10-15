import { Request, Response } from 'express';
import { noteActivity } from '../middleware/activity';
import { loginSchema, registerSchema, roleQuerySchema, setPasswordSchema } from '../schemas/auth.schema';
import { accountService, authService } from '../services';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';
import { currentUser, requestSource } from '../utils/request';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(loginSchema, req.body);
  try {
    const result = await authService.login(input.username, input.password, requestSource(req));
    noteActivity(res, { action: 'LOGIN', moduleCode: 'Account', userId: result.profile.id });
    sendSuccess(res, result, 'เข้าสู่ระบบสำเร็จ');
  } catch (err) {
    if (err instanceof AppError && err.code === 'invalid_credentials') {
      noteActivity(res, { action: 'LOGIN_FAILED', moduleCode: 'Account', username: input.username });
    }
    throw err;
  }
});

export const demo = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.demoLogin(requestSource(req));
  noteActivity(res, { action: 'LOGIN', moduleCode: 'Account', userId: result.profile.id });
  sendSuccess(res, result, 'เข้าสู่ระบบสาธิตสำเร็จ');
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(registerSchema, req.body);
  const created = await authService.register(input);
  noteActivity(res, { action: 'REGISTER', moduleCode: 'Account', userId: created.id });
  sendSuccess(res, created, 'สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ', 201);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const user = currentUser(req);
  await authService.logout(user.sessionId);
  noteActivity(res, { action: 'LOGOUT', moduleCode: 'Account', userId: user.userId });
  sendSuccess(res, null, 'ออกจากระบบสำเร็จ');
});

export const profile = asyncHandler(async (req: Request, res: Response) => {
  const user = currentUser(req);
  const [profileData, roles] = await Promise.all([
    accountService.profile(user.userId),
    accountService.rolesOf(user.userId),
  ]);
  sendSuccess(res, { profile: profileData, roles }, 'สำเร็จ');
});

export const roles = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, { roles: await accountService.rolesOf(currentUser(req).userId) }, 'สำเร็จ');
});

export const selectRole = asyncHandler(async (req: Request, res: Response) => {
  const { roleId } = parse(roleQuerySchema, req.query);
  const profileData = await accountService.selectRole(currentUser(req).userId, roleId);
  sendSuccess(res, { profile: profileData }, 'เลือกสิทธิ์ผู้ใช้สำเร็จ');
});

export const setFirstTimePassword = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(setPasswordSchema, req.body);
  await accountService.setFirstTimePassword(currentUser(req).userId, input.password);
  sendSuccess(res, null, 'เปลี่ยนรหัสผ่านสำเร็จ');
});

export const permission = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, { modules: await accountService.permissionMenu(currentUser(req).userId) }, 'สำเร็จ');
});
