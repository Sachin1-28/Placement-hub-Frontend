"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { Badge } from "../ui/badge";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useCookies } from "react-cookie";
import { useRouter } from "next/navigation";
import {
  resetUploadStatus,
  uploadProfileImage,
} from "@/redux/slice/addUser/adduser";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

export function Settings() {
  const dispatch = useAppDispatch();
  const [cookies] = useCookies(["token"]);
  const [profile, setProfile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const user = useAppSelector((state) => state.userSignIn.user);
  const uploadStatus = useAppSelector((state) => state.userAccess.uploadStatus);
  const isLoading = useAppSelector((state) => state.userAccess.isLoading);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null); // Reference for the file input

  useEffect(() => {
    if (
      uploadStatus &&
      (uploadStatus.includes("success") || uploadStatus.includes("error"))
    ) {
      // Reset upload status and preview after 3 seconds
      const timer = setTimeout(() => {
        setPreviewUrl(null); // Clear preview
        setProfile(null); // Reset profile
        dispatch(resetUploadStatus()); // Reset upload status in redux store

        // Clear the file input field
        if (fileInputRef.current) {
          fileInputRef.current.value = ""; // Clear file input manually
        }
      }, 3000); // 3 seconds delay

      // Refresh user data after a successful upload
      if (uploadStatus.includes("success")) {
        const token = cookies.token;
        dispatch(userVerify({ token })); // Fetch updated user profile
      }

      // Cleanup function to clear timeout if component unmounts before 3 seconds
      return () => clearTimeout(timer);
    }
  }, [uploadStatus, dispatch, cookies.token]);

  useEffect(() => {
    if (!cookies.token) {
      dispatch(resetSignIn());
      router.push("/signin");
    } else {
      dispatch(userVerify({ token: cookies.token }))
        .unwrap()
        .catch((error: any) => {
          console.error("User verification failed", error);
        });
    }
  }, [cookies.token, dispatch, router]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setProfile(file);
      setPreviewUrl(URL.createObjectURL(file));
      dispatch(resetUploadStatus());
    }
  };

  const handleUpload = () => {
    if (!profile) {
      dispatch(resetUploadStatus());
      return;
    }

    const userId = user?.user?.id;
    const token = cookies.token;

    if (userId && token) {
      dispatch(uploadProfileImage({ userId, profile, token }));
    } else {
      dispatch(resetUploadStatus());
    }
  };

  const handleRemoveImage = () => {
    setProfile(null);
    setPreviewUrl(null);
    dispatch(resetUploadStatus());

    // Clear the file input when removing the image
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear file input manually
    }
  };

  return (
    <div className="px-4 md:px-12 lg:px-20">
      <Tabs defaultValue="account" className="w-full">
        {/* Responsive layout for TabsTrigger */}
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <TabsTrigger value="account">Manage Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="help">Help</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="account">
          {/* Responsive grid for profile and upload cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Profile Information Card */}
            <Card className="shadow-md p-8 rounded-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Adjust flex layout for responsiveness */}
                <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-8">
                  {user?.user?.profile && (
                    <img
                      src={user.user.profile}
                      alt="User Profile"
                      className="w-32 h-32 object-cover rounded-full border"
                    />
                  )}
                  <div className="space-y-2 text-center md:text-left">
                    <h3 className="text-2xl font-semibold">
                      {user?.user?.firstName} {user?.user?.lastName}
                    </h3>
                    {user?.user?.degree || user?.user?.department ? (
                      <>
                        <p className="text-lg text-gray-600">
                          {user.user.degree || "No Degree Available"}
                        </p>
                        <p className="text-lg text-gray-600">
                          {user.user.department || "No Department Available"}
                        </p>
                      </>
                    ) : (
                      <p className="text-lg text-gray-600">
                        {user?.user?.designation || "No Designation Available"}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upload Photo Card */}
            <Card className="shadow-md p-8 rounded-lg">
              <CardHeader>
                <CardTitle className="text-xl">Upload New Photo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="border border-gray-300 p-2"
                    ref={fileInputRef}
                  />
                  {previewUrl && (
                    <div className="mt-4">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-full border"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center">
                {previewUrl ? (
                  <>
                    <Button
                      onClick={handleUpload}
                      className="bg-blue-500 text-white hover:bg-blue-600"
                      disabled={isLoading}
                    >
                      {isLoading ? "Uploading..." : "Upload"}
                    </Button>
                    <Button
                      onClick={handleRemoveImage}
                      variant="outline"
                      className="text-red-500 border-red-500 hover:bg-red-100"
                    >
                      Remove Image
                    </Button>
                  </>
                ) : (
                  <Button disabled className="bg-gray-400 text-white">
                    No Image Selected
                  </Button>
                )}
              </CardFooter>
              {uploadStatus && (
                <div className="mt-4">
                  <Badge
                    className={`ml-2 ${
                      uploadStatus.includes("success")
                        ? "bg-green-500"
                        : "bg-red-500"
                    }`}
                  >
                    {uploadStatus}
                  </Badge>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="password">Password Content</TabsContent>
        <TabsContent value="help">Help Content</TabsContent>
        <TabsContent value="about">About Content</TabsContent>
      </Tabs>
    </div>
  );
}
