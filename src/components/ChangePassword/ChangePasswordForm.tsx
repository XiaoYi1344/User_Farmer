"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { postChangePassword } from "@/services/axiosInstance";
import { AxiosError } from "axios";
import toast from "react-hot-toast";

type FormData = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const ChangePasswordForm: React.FC = () => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("❌ Mật khẩu xác nhận không khớp!");
      return;
    }

    try {
      await postChangePassword(data); // Gửi luôn confirmPassword
      toast.success("✅ Đổi mật khẩu thành công!");
      reset();
    } catch (err) {
      const error = err as AxiosError<{ message: string }>;
      const message =
        error.response?.data?.message ||
        "❌ Đổi mật khẩu thất bại. Vui lòng thử lại.";
      toast.error(message);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold mb-4">Đổi mật khẩu</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <input
            type="password"
            placeholder="Mật khẩu cũ"
            {...register("oldPassword", { required: "Vui lòng nhập mật khẩu cũ" })}
            className="w-full border rounded px-4 py-2"
          />
          {errors.oldPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.oldPassword.message}</p>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Mật khẩu mới"
            {...register("newPassword", {
              required: "Vui lòng nhập mật khẩu mới",
              minLength: { value: 6, message: "Tối thiểu 6 ký tự" },
            })}
            className="w-full border rounded px-4 py-2"
          />
          {errors.newPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.newPassword.message}</p>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Xác nhận mật khẩu"
            {...register("confirmPassword", {
              required: "Vui lòng xác nhận mật khẩu",
              validate: (value) =>
                value === watch("newPassword") || "Mật khẩu xác nhận không khớp",
            })}
            className="w-full border rounded px-4 py-2"
          />
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full bg-green-600 text-white">
          Xác nhận đổi mật khẩu
        </Button>
      </form>
    </div>
  );
};

export default ChangePasswordForm;
