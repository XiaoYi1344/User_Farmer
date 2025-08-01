"use client";

import {
  Box,
  Button,
  Container,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  TextField,
  Typography,
  Breadcrumbs,
  Link as MuiLink,
  Stack,
  MenuItem,
} from "@mui/material";
import { useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Cookies from "js-cookie";
import {
  getUserById,
  putUpdateProfile,
  postChangePassword,
} from "@/services/axiosInstance";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { schemaUpdateProfile, schemaPasswordChange } from "@/utils/validator";
import {
  UpdateProfilePayload,
  ChangePasswordPayload,
  UserProfileData,
} from "@/constant/type-res-api";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import dayjs from "dayjs";

const genders = ["Male", "Female", "Other"];

const Account = () => {
  const queryClient = useQueryClient();
  const userId = useMemo(() => Cookies.get("user_id"), []);

  const profileForm = useForm<UpdateProfilePayload>({
    resolver: yupResolver(schemaUpdateProfile),
    mode: "onSubmit",
    defaultValues: {
      userName: "",
      email: "",
      phone: "",
      nameCompany: "",
      city: "",
      district: "",
      address: "",
      gender: "Other",
      dateOfBirth: "",
    },
  });

  const passwordForm = useForm<ChangePasswordPayload>({
    resolver: yupResolver(schemaPasswordChange),
    mode: "onSubmit",
    defaultValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const { data, isLoading } = useQuery<UserProfileData>({
    queryKey: ["user", userId],
    queryFn: () => getUserById(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (data) {
      profileForm.reset({
        userName: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        nameCompany: data.nameCompany || "",
        city: data.city || "",
        district: data.district || "",
        gender: data.gender || "Other",
        dateOfBirth: data.dateOfBirth
          ? dayjs(data.dateOfBirth).format("DD/MM/YYYY")
          : "",
      });
    }
  }, [data, profileForm]);

  const updateProfile = useMutation({
    mutationFn: putUpdateProfile,
    onSuccess: () => {
      toast.success("✅ Hồ sơ đã được cập nhật!");
      queryClient.invalidateQueries({ queryKey: ["user", userId] });
    },
    onError: () => toast.error("❌ Cập nhật hồ sơ thất bại."),
  });

  const changePassword = useMutation({
    mutationFn: postChangePassword,
    onSuccess: () => {
      toast.success("🔐 Mật khẩu đã được thay đổi!");
      passwordForm.reset();
    },
    onError: () => toast.error("⚠️ Đổi mật khẩu thất bại."),
  });

  const handleProfileSubmit = (values: UpdateProfilePayload) => {
    if (!userId) return toast.warning("Không tìm thấy ID người dùng.");
    const formatted = {
      ...values,
      dateOfBirth: values.dateOfBirth
        ? dayjs(values.dateOfBirth, "DD/MM/YYYY").format("YYYY-MM-DD")
        : "",
    };
    updateProfile.mutate(formatted);
  };

  const handlePasswordSubmit = (values: ChangePasswordPayload) => {
    changePassword.mutate(values);
  };

  if (!userId) {
    return (
      <Box py={10} textAlign="center">
        <Typography variant="h6">
          Vui lòng đăng nhập để xem thông tin tài khoản.
        </Typography>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box py={10} textAlign="center">
        <Typography variant="h6">Đang tải dữ liệu...</Typography>
      </Box>
    );
  }

  const fields: (keyof UpdateProfilePayload)[] = [
    "userName",
    "email",
    "phone",
    "address",
    "nameCompany",
    "city",
    "district",
    "gender",
    "dateOfBirth",
  ];

  const getLabel = (key: keyof UpdateProfilePayload) => {
    switch (key) {
      case "userName":
        return "Tên đăng nhập";
      case "email":
        return "Email";
      case "phone":
        return "Số điện thoại";
      case "address":
        return "Địa chỉ";
      case "nameCompany":
        return "Tên công ty";
      case "city":
        return "Thành phố";
      case "district":
        return "Quận/Huyện";
      case "gender":
        return "Giới tính";
      case "dateOfBirth":
        return "Ngày sinh (dd/MM/yyyy)";
      default:
        return key;
    }
  };

  const passwordFields: (keyof ChangePasswordPayload)[] = [
    "oldPassword",
    "newPassword",
    "confirmPassword",
  ];

  const getPasswordFieldLabel = (key: keyof ChangePasswordPayload) => {
    switch (key) {
      case "oldPassword":
        return "Mật khẩu hiện tại";
      case "newPassword":
        return "Mật khẩu mới";
      case "confirmPassword":
        return "Xác nhận mật khẩu";
      default:
        return key;
    }
  };

  return (
    <Box bgcolor="#fff" py={5} pt={30}>
      <Container maxWidth="lg">
        <ToastContainer />
        <Breadcrumbs sx={{ mb: 3 }}>
          <MuiLink underline="hover" color="inherit" href="/">
            Trang chủ
          </MuiLink>
          <Typography color="text.primary">Tài khoản</Typography>
        </Breadcrumbs>

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 3}}>
            <Typography fontWeight={600} mb={2}>
              Quản lý tài khoản
            </Typography>
            <List dense>
              <ListSubheader disableSticky>Thông tin</ListSubheader>
              <ListItemButton selected>
                <ListItemText primary="Hồ sơ của tôi" />
              </ListItemButton>
              <ListItemButton>
                <ListItemText primary="Sổ địa chỉ" />
              </ListItemButton>
            </List>
          </Grid>

          <Grid size={{ xs: 12, md: 9}}>
            {/* Profile Form */}
            <Box
              component="form"
              onSubmit={profileForm.handleSubmit(handleProfileSubmit)}
              p={4}
              borderRadius={2}
              boxShadow={2}
              bgcolor="#fefefe"
              mb={6}
            >
              <Typography variant="h6" fontWeight={700} color="#388e3c" mb={3}>
                Cập nhật hồ sơ
              </Typography>
              <Grid container spacing={2}>
                {fields.map((key) => (
                  <Grid size={{ xs: 12, md: 6}} key={key}>
                    <Controller
                      name={key}
                      control={profileForm.control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label={getLabel(key)}
                          fullWidth
                          select={key === "gender"}
                          variant="outlined"
                          type={key === "dateOfBirth" ? "text" : undefined}
                          error={!!profileForm.formState.errors[key]}
                          helperText={
                            profileForm.formState.errors[
                              key
                            ]?.message?.toString() || ""
                          }
                        >
                          {key === "gender" &&
                            genders.map((g) => (
                              <MenuItem key={g} value={g}>
                                {g}
                              </MenuItem>
                            ))}
                        </TextField>
                      )}
                    />
                  </Grid>
                ))}
              </Grid>
              <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
                <Button variant="outlined" onClick={() => profileForm.reset()}>
                  Hủy
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="success"
                  disabled={updateProfile.isPending}
                >
                  {updateProfile.isPending ? "Đang lưu..." : "Lưu thay đổi"}
                </Button>
              </Box>
            </Box>

            {/* Password Form */}
            <Box
              component="form"
              onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
              p={4}
              borderRadius={2}
              boxShadow={2}
              bgcolor="#f9f9f9"
            >
              <Typography variant="h6" fontWeight={700} color="#d32f2f" mb={3}>
                Đổi mật khẩu
              </Typography>
              <Stack spacing={2}>
                {passwordFields.map((fieldName) => (
                  <Controller
                    key={fieldName}
                    name={fieldName}
                    control={passwordForm.control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type="password"
                        label={getPasswordFieldLabel(fieldName)}
                        variant="outlined"
                        error={!!passwordForm.formState.errors[fieldName]}
                        helperText={
                          passwordForm.formState.errors[
                            fieldName
                          ]?.message?.toString() || ""
                        }
                      />
                    )}
                  />
                ))}
              </Stack>
              <Box mt={3} display="flex" justifyContent="flex-end">
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={changePassword.isPending}
                >
                  {changePassword.isPending
                    ? "Đang đổi mật khẩu..."
                    : "Đổi mật khẩu"}
                </Button>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Account;
