"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState } from "react";
import dynamic from "next/dynamic";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useCookies } from "react-cookie";
import { postSignIn, userVerify } from "@/redux/slice/user/user";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { RootState } from "@/redux/store";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";

const FormSchema = z.object({
  email: z.string().min(2, {
    message: "email must be at least 2 characters.",
  }),
  password: z.string().min(7, {
    message: "Password must be at least 7 characters.",
  }),
});
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

const LoginPage1 = () => {
  const user = useAppSelector((state) => state.userSignIn.user);
  const token = useAppSelector((state) => state.userSignIn.token);
  const dispatch = useDispatch<ThunkDispatch<RootState, any, AnyAction>>();
  const [cookies, setCookie] = useCookies(["token"]);
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });


  async function onSubmit(data: { email: string; password: string }) {
    setIsLoading(true);
    try {
      // Dispatch sign-in action
      const signInResponse = await dispatch(postSignIn(data)).unwrap();
      if (signInResponse) {
        // Verify user after sign-in
        const verifyResponse = await dispatch(userVerify({ token: signInResponse.token })).unwrap();
        if (verifyResponse) {
          router.push("/dashboard");
        } else {
          console.log("User verification failed");
        }
      }
    } catch (error) {
      console.error("An error occurred:", error);
    } finally {
      setIsLoading(false);
    }
  }


  return (
    <div
      style={{
        backgroundImage: "url(/bck.jpg)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderRadius: "10px",
        padding: "20px",
        color: "white",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Card className="bg-gray-800 bg-opacity-70 p-6 rounded-lg shadow-lg w-full max-w-md">
        <CardHeader>
          <CardTitle className=" text-white ">Login</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=" text-white ">
            Enter your credentials to get logged in
          </p>
          <br />
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <div className="mb-2">
                      <FormLabel className=" text-white ">Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="mb-2">
                      <FormLabel className=" text-white ">Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Enter your password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Loading...' : 'Submit'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage1;
