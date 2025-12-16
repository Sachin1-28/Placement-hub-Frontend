"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  verifyResetPasswordLink,
  resetPassword,
} from "@/redux/slice/resetPassword/resetpassword";
import { RootState } from "@/redux/store";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

const ResetPassword: React.FC<{ params: { id: string; token: string } }> = ({
  params,
}) => {
  const router = useRouter();
  const dispatch = useDispatch<ThunkDispatch<RootState, any, AnyAction>>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { id, token } = params;

  useEffect(() => {
    if (id && token) {
      dispatch(verifyResetPasswordLink({ id, token }))
        .unwrap()
        .catch((error) => {
          console.error("Verification failed:", error);
          // Optionally redirect to a failure page or show a message
        });
    }
  }, [dispatch, id, token]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const resultAction = await dispatch(resetPassword({ id, token, password }));

      if (resetPassword.fulfilled.match(resultAction)) {
        router.push("/dashboard");
      } else {
        console.error("Failed to reset password:", resultAction.payload);
      }
    } catch (error) {
      console.error("An error occurred:", error);
    }
  };

  return (
    <Card className="max-w-md mx-auto my-4 p-6">
      <CardHeader>
        <CardTitle>Reset Password</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <Input
              type="password"
              name="password"
              placeholder="New Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <Input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">
            Reset Password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ResetPassword;
