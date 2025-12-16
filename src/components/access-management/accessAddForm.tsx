"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CirclePlus, Loader2, Loader2Icon, MinusCircle } from "lucide-react";
import { createModule } from "@/redux/slice/module/module";
import { useDispatch } from "react-redux";
import { useCookies } from "react-cookie";
import { toast } from "../ui/use-toast";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useRouter } from "next/navigation";
import SubmitButton from "../common/submitButton";
import { useTheme } from "next-themes";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { RootState } from "@/redux/store";

interface Submodule {
  name: string;
  functionalities: string[];
}

interface Errors {
  module: string;
  moduleFunctionalities: string[];
  submodules: Submodule[];
}

const initialErrors: Errors = {
  module: "",
  moduleFunctionalities: [""],
  submodules: [{ name: "", functionalities: [""] }],
};

interface ModuleData {
  module: string;
  module_functionality: string[];
  access: {
    submodule: string;
    submodules_functionality: string[];
  }[];
}

interface Message {
  key: string;
  value: string;
}

const AccessAddForm: React.FC = () => {
  const { theme } = useTheme();
  const [loading, setLoading] = useState<boolean>(false);
  const [module, setModule] = useState<string>("");
  const [moduleFunctionalities, setModuleFunctionalities] = useState<string[]>([
    "",
  ]);
  const [submodules, setSubmodules] = useState<Submodule[]>([
    { name: "", functionalities: [""] },
  ]);
  const [error, setError] = useState<Errors>();
  const [errors, setErrors] = useState<Errors>(initialErrors);
  const dispatch = useDispatch<ThunkDispatch<any, any, AnyAction>>();
  const [cookies] = useCookies(["token"]);
  const router = useRouter();

  useEffect(() => {
    if (!cookies.token) {
      dispatch(resetSignIn());
      router.push("/signin");
    } else {
      dispatch(userVerify({ token: cookies.token }))
        .unwrap()
        .catch((error) => {
          console.error("User verification failed", error);
        });
    }
  }, [cookies.token, dispatch, router]);

  const handleAddModuleFunctionality = () => {
    setModuleFunctionalities((prevFunctionalities) => [
      ...prevFunctionalities,
      "",
    ]);
  };

  const handleRemoveModuleFunctionality = (index: number) => {
    if (index === 0 || moduleFunctionalities.length === 1) return;

    const updatedFunctionalities = moduleFunctionalities.filter(
      (_, idx) => idx !== index
    );

    setModuleFunctionalities(updatedFunctionalities);
  };

  const handleAddSubmodule = () => {
    setSubmodules((prevSubmodules) => [
      ...prevSubmodules,
      { name: "", functionalities: [""] },
    ]);
  };

  const handleAddFunctionality = (submoduleIndex: number) => {
    setSubmodules((prevSubmodules) => {
      const updatedSubmodules = [...prevSubmodules];
      updatedSubmodules[submoduleIndex].functionalities.push("");
      return updatedSubmodules;
    });
  };

  const handleRemoveFunctionality = (
    submoduleIndex: number,
    functionalityIndex: number
  ) => {
    setSubmodules((prevSubmodules) => {
      const updatedSubmodules = [...prevSubmodules];
      if (
        functionalityIndex === 0 ||
        updatedSubmodules[submoduleIndex].functionalities.length === 1
      )
        return updatedSubmodules;
      updatedSubmodules[submoduleIndex].functionalities = updatedSubmodules[
        submoduleIndex
      ].functionalities.filter((_, idx) => idx !== functionalityIndex);
      return updatedSubmodules;
    });
  };

  const handleRemoveSubmodule = (index: number) => {
    if (index === 0 || submodules.length === 1) return;
    setSubmodules((prevSubmodules) =>
      prevSubmodules.filter((_, idx) => idx !== index)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check for any validation errors
    const hasErrors =
      errors.module !== "" ||
      errors.moduleFunctionalities.some((error) => error !== "") ||
      errors.submodules.some(
        (submodule) =>
          submodule.name !== "" ||
          submodule.functionalities.some((error) => error !== "")
      );

    if (hasErrors) {
      toast({
        title: "Error",
        description: "Please correct the validation errors before submitting.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const moduleData: ModuleData = {
        module,
        module_functionality: moduleFunctionalities.filter(
          (func) => func.trim() !== ""
        ),
        access: submodules
          .filter((submodule) => submodule.name.trim() !== "")
          .map((submodule) => ({
            submodule: submodule.name,
            submodules_functionality: submodule.functionalities.filter(
              (func) => func.trim() !== ""
            ),
          })),
      };

      const resultAction = await dispatch(createModule(moduleData));

      if (createModule.fulfilled.match(resultAction)) {
        const successMessage =
          (resultAction.payload.message as Message[]).find(
            (msg) => msg.key === "Success"
          )?.value || "Module Added Successfully";
        toast({
          title: "Success",
          description: successMessage || "Module Added Successfully",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
        router.push("/access-management/access-control");
      } else if (createModule.rejected.match(resultAction)) {
        const errorMessage =
          resultAction.payload?.message.find((msg: { key: string; }) => msg.key === "error")
            ?.value || "An error occurred while creating the module";
        throw new Error(errorMessage);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Error creating module:", error.message);
        toast({
          title: "Error",
          description:
            error.message || "Internal server error. Please try again later.",
          variant: "destructive",
        } as any);
      }
    } finally {
      setLoading(false);
    }
  };


  const validateModuleName = (name: string) => {
    const regex = /^[A-Za-z\s]+$/;
    return regex.test(name)
      ? ""
      : "Module name can contain only letters and spaces.";
  };

  const validateFunctionality = (functionality: string) => {
    const regex = /^[A-Za-z-]+$/;
    return regex.test(functionality)
      ? ""
      : "Functionality can contain only letters and hyphens.";
  };

  const handleChangeModule = (value: string) => {
    setModule(value);
    setErrors((prev) => ({ ...prev, module: validateModuleName(value) }));
  };

  const handleChangeModuleFunctionality = (index: number, value: string) => {
    const updatedFunctionalities = [...moduleFunctionalities];
    updatedFunctionalities[index] = value;
    setModuleFunctionalities(updatedFunctionalities);

    const updatedErrors = [...errors.moduleFunctionalities];
    updatedErrors[index] = validateFunctionality(value);
    setErrors((prev) => ({ ...prev, moduleFunctionalities: updatedErrors }));
  };

  const handleChangeSubmodule = (index: number, value: string) => {
    const updatedSubmodules = [...submodules];
    updatedSubmodules[index].name = value;
    setSubmodules(updatedSubmodules);

    const updatedErrors = [...errors.submodules];
    if (!updatedErrors[index])
      updatedErrors[index] = { name: "", functionalities: [] };
    updatedErrors[index].name = validateModuleName(value);
    setErrors((prev) => ({ ...prev, submodules: updatedErrors }));
  };

  const handleChangeFunctionality = (
    submoduleIndex: number,
    functionalityIndex: number,
    value: string
  ) => {
    const updatedSubmodules = [...submodules];
    updatedSubmodules[submoduleIndex].functionalities[functionalityIndex] =
      value;
    setSubmodules(updatedSubmodules);

    const updatedErrors = [...errors.submodules];
    if (!updatedErrors[submoduleIndex])
      updatedErrors[submoduleIndex] = { name: "", functionalities: [] };
    if (!updatedErrors[submoduleIndex].functionalities[functionalityIndex]) {
      updatedErrors[submoduleIndex].functionalities[functionalityIndex] = "";
    }
    updatedErrors[submoduleIndex].functionalities[functionalityIndex] =
      validateFunctionality(value);
    setErrors((prev) => ({ ...prev, submodules: updatedErrors }));
  };

  const isDarkMode = theme === "dark";

  const styles = {
    headerColor: isDarkMode ? "#ffffff" : "#6482AD",
    headerUnderline: isDarkMode ? "#ffffff" : "#405189",
    tableHeaderBg: isDarkMode ? "#1F2937" : "#6482ad",
    cardBg: isDarkMode ? "#374151" : "#ffffff",
    cardShadow: isDarkMode
      ? "0px 4px 8px rgba(255, 255, 255, 0.1)"
      : "0px 4px 8px rgba(0, 0, 0, 0.1)",
    textColor: isDarkMode ? "#E5E7EB" : "#000000",
    inputBorderColor: isDarkMode ? "#6B7280" : "#39aecf",
    inputBg: isDarkMode ? "#1F2937" : "#F3F4F6",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    buttonBg: isDarkMode ? "#2563EB" : "#ff9c39",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  return (
    <div>
      <div
        className="absolute bg-cover bg-center z-0"
        style={{
          backgroundImage: "url('/control-background-1.jpeg')",
          filter: "blur(8px)", // Apply blur here
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>
      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        {/* <h2 className="scroll-m-20 text-3xl font-semibold tracking-tight text-center mb-8">
          Access Add Form
        </h2> */}
        <div className="flex-grow flex justify-center mb-8">
          <h2
            className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
            style={{
              color: styles.headerColor,
              borderBottom: `3px solid ${styles.headerUnderline}`,
              letterSpacing: "0.1em", // Increased letter spacing for a modern look
              textTransform: "uppercase", // Make the text uppercase for emphasis
            }}
          >
            Access Add Form
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: "-8px",
                width: "50px",
                height: "3px",
                backgroundColor: styles.headerUnderline,
                transform: "translateX(-50%)",
              }}
            ></div>
          </h2>
        </div>
        <Card
          className="shadow-xl mx-auto bg-white rounded-lg w-full p-6"
          style={{
            boxShadow: styles.cardShadow,
            backgroundColor: styles.cardBg,
            color: styles.textColor,
          }}
        >
          <CardHeader>
            <div className="flex-grow flex justify-center"></div>
            <div
              className="p-6 rounded-md shadow-md"
              style={{
                borderColor: styles.inputBorderColor,
                color: styles.textColor,
                backgroundColor: styles.inputBg,
              }}
            >
              <h2 className="text-lg mb-2 font-bold">
                What is Access Module Add Form ?
              </h2>
              <div className="text-sm text-justify">
                <i>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed
                  do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                  <ul className="list-disc ml-4 mt-2">
                    <li>
                      Sed ut perspiciatis unde omnis iste natus error sit
                      voluptatem accusantium doloremque laudantium, totam rem
                      aperiam, eaque ipsa quae ab illo inventore veritatis et
                      quasi architecto beatae vitae dicta sunt explicabo.
                    </li>

                    <li>
                      Ut enim ad minima veniam, quis nostrum exercitationem
                      ullam corporis suscipit laboriosam, nisi ut aliquid ex ea
                      commodi consequatur.
                    </li>
                  </ul>
                </i>
              </div>
            </div>
          </CardHeader>
          <p className="text-sm mb-4">
            <h2 className="font-bold text-xl">Instructions :</h2>
            <ul className="list-disc ml-6">
              <li>You can Create a Module and Submodule using this form.</li>
              <li>A Module can have multiple Submodule.</li>
              <li>You have a + icon to add the n number of Submodules.</li>
              <li>
                You also have - icon to remove the unwanted submodule before
                add.
              </li>
              <li>
                Click on the button submit to store the values successfully.
              </li>
            </ul>
          </p>
          <form onSubmit={handleSubmit}>
            {/* doubt on the error message */}
            {error &&
              typeof error === "object" &&
              Object.values(error).map((errMsg, index) => (
                <div key={index} className="text-red-500 mb-4">
                  {errMsg}
                </div>
              ))}
            <div className="mb-4">
              <Input
                placeholder="Module Name"
                value={module}
                onChange={(e) => handleChangeModule(e.target.value)}
                required
              />
              {errors.module && (
                <div className="text-red-500 mt-1">{errors.module}</div>
              )}
            </div>
            <div className="mb-4">
              {moduleFunctionalities.map((functionality, index) => (
                <div key={index} className="mb-2">
                  <div className="flex items-center">
                    <Input
                      placeholder="Module Functionality"
                      value={functionality}
                      onChange={(e) =>
                        handleChangeModuleFunctionality(index, e.target.value)
                      }
                      className="mr-2"
                    />
                    {index === 0 ? (
                      moduleFunctionalities.length > 1 ? null : (
                        <CirclePlus
                          className="text-green-500 cursor-pointer ml-2"
                          onClick={handleAddModuleFunctionality}
                        />
                      )
                    ) : (
                      <>
                        <CirclePlus
                          className="text-green-500 cursor-pointer ml-2"
                          onClick={handleAddModuleFunctionality}
                        />
                        <MinusCircle
                          className="text-red-500 cursor-pointer ml-2"
                          onClick={() => handleRemoveModuleFunctionality(index)}
                        />
                      </>
                    )}
                  </div>
                  {errors.moduleFunctionalities[index] && (
                    <div className="text-red-500 mt-1">
                      {errors.moduleFunctionalities[index]}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {submodules.map((submodule, submoduleIndex) => (
              <div key={submoduleIndex} className="mb-6 flex flex-col">
                <div className="mb-2">
                  <div className="flex items-center">
                    <Input
                      placeholder="Submodule"
                      value={submodule.name}
                      onChange={(e) =>
                        handleChangeSubmodule(submoduleIndex, e.target.value)
                      }
                      className="mr-2"
                    />
                    {submoduleIndex === 0 ? (
                      submodules.length > 1 ? null : (
                        <CirclePlus
                          className="text-green-500 cursor-pointer ml-2"
                          onClick={handleAddSubmodule}
                        />
                      )
                    ) : (
                      <>
                        <CirclePlus
                          className="text-green-500 cursor-pointer ml-2"
                          onClick={handleAddSubmodule}
                        />
                        <MinusCircle
                          className="text-red-500 cursor-pointer ml-2"
                          onClick={() => handleRemoveSubmodule(submoduleIndex)}
                        />
                      </>
                    )}
                  </div>
                  {errors.submodules[submoduleIndex]?.name && (
                    <div className="text-red-500 mt-1">
                      {errors.submodules[submoduleIndex].name}
                    </div>
                  )}
                </div>
                {submodule.functionalities.map(
                  (functionality, functionalityIndex) => (
                    <div key={functionalityIndex} className="mb-2">
                      <div className="flex items-center">
                        <Input
                          placeholder="Submodule Functionality"
                          value={functionality}
                          onChange={(e) =>
                            handleChangeFunctionality(
                              submoduleIndex,
                              functionalityIndex,
                              e.target.value
                            )
                          }
                          className="mr-2"
                        />
                        {functionalityIndex === 0 ? (
                          submodule.functionalities.length > 1 ? null : (
                            <CirclePlus
                              className="text-green-500 cursor-pointer ml-2"
                              onClick={() =>
                                handleAddFunctionality(submoduleIndex)
                              }
                            />
                          )
                        ) : (
                          <>
                            <CirclePlus
                              className="text-green-500 cursor-pointer ml-2"
                              onClick={() =>
                                handleAddFunctionality(submoduleIndex)
                              }
                            />
                            <MinusCircle
                              className="text-red-500 cursor-pointer ml-2"
                              onClick={() =>
                                handleRemoveFunctionality(
                                  submoduleIndex,
                                  functionalityIndex
                                )
                              }
                            />
                          </>
                        )}
                      </div>
                      {errors.submodules[submoduleIndex]?.functionalities[
                        functionalityIndex
                      ] && (
                          <div className="text-red-500 mt-1">
                            {
                              errors.submodules[submoduleIndex].functionalities[
                              functionalityIndex
                              ]
                            }
                          </div>
                        )}
                    </div>
                  )
                )}
              </div>
            ))}
            <div className="flex justify-end mt-2">
              <SubmitButton loading={loading} handleSubmit={handleSubmit} />
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AccessAddForm;
