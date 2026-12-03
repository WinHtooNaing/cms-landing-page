import { axiosInstance } from "./axiosInstance"
export type registerProps = {
  name: string
  email: string
  password: string
  phone: string
}
export type loginProps = {
  email: string
  password: string
}
export type resetPasswordProps = {
  token: string
  newPassword: string
  confirmPassword: string
}

export const register = async (payload: registerProps) => {
  try {
    const response = await axiosInstance.post("/auth/register", payload, {
      validateStatus: () => true,
    })
    return response.data
  } catch (error: any) {
    return error.message
  }
}

export const login = async (payload: loginProps) => {
  try {
    const response = await axiosInstance.post("/auth/login", payload, {
      validateStatus: () => true,
    })
    return response.data
  } catch (error: any) {
    return error.message
  }
}

export const verifyEmail = async (token: string) => {
  try {
    const response = await axiosInstance.post(
      "/auth/verify-email",
      { token },
      { validateStatus: () => true }
    )
    return response.data
  } catch (error: unknown) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Unable to verify your email",
    }
  }
}
export const resendVerificationEmail = async (email: string) => {
  try {
    const response = await axiosInstance.post(
      "/auth/resend-verification",
      { email },
      { validateStatus: () => true }
    )
    return response.data
  } catch (error: unknown) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to send the verification email",
    }
  }
}

export const forgotPassword = async (email: string) => {
  try {
    const response = await axiosInstance.post(
      "/auth/forgot-password",
      { email },
      { validateStatus: () => true }
    )
    return response.data
  } catch (error: any) {
    return error.message
  }
}

export const resetPassword = async (payload: resetPasswordProps) => {
  try {
    const response = await axiosInstance.post("/auth/reset-password", payload, {
      validateStatus: () => true,
    })
    return response.data
  } catch (error: unknown) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to reset your password",
    }
  }
}

export const checkCurrentUser = async () => {
  const response = await axiosInstance.get("/auth/me")
  return response.data
}
