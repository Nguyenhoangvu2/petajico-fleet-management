const AuthService = require("./auth.service");
const asyncHandler = require("../../utils/asyncHandler");
const { success } = require("../../utils/apiResponse");
const MESSAGES = require("../../constants/messages");

const login = asyncHandler(async (req, res) => {
  const data = await AuthService.login(req.body);

  return success(
    res,
    data,
    MESSAGES.AUTH?.LOGIN_SUCCESS || "Đăng nhập thành công"
  );
});

const getProfile = asyncHandler(async (req, res) => {
  const data = await AuthService.getProfile(req.user.id);

  return success(
    res,
    data,
    MESSAGES.USER?.FETCHED || "Lấy thông tin người dùng thành công"
  );
});

const register = asyncHandler(async (req, res) => {
  const data = await AuthService.register(req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.USER?.CREATED || "Tạo người dùng thành công",
    201
  );
});

const changePassword = asyncHandler(async (req, res) => {
  await AuthService.changePassword(req.user.id, req.body);

  return success(
    res,
    null,
    MESSAGES.USER?.PASSWORD_CHANGED || "Đổi mật khẩu thành công"
  );
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = await AuthService.updateProfile(req.user.id, req.body, req.user);

  return success(
    res,
    data,
    MESSAGES.USER?.UPDATED || "Cập nhật thông tin thành công"
  );
});

const logout = asyncHandler(async (req, res) => {
  await AuthService.logout(req.user.id);

  return success(
    res,
    null,
    MESSAGES.AUTH?.LOGOUT_SUCCESS || "Đăng xuất thành công"
  );
});

module.exports = {
  login,
  getProfile,
  register,
  changePassword,
  updateProfile,
  logout,
};