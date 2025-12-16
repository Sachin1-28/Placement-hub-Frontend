"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CirclePlus, Loader2, MinusCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchModuleById,
  setModuleFunctionalities,
  setSubmodules,
  updateModule,
  setModules,
  setModuleName,
} from "@/redux/slice/module/module";
import { toast } from "../ui/use-toast";
import SubmitButton from "../common/submitButton";
import RequiredTooltip from "../common/requiredTooltip";
import HelpTooltip from "../common/helpTooltip";
import { useTheme } from "next-themes";
import { RootState } from "@/redux/store";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";

interface Submodule {
  name: string;
  functionalities: string[];
}
interface Module {
  name: string;
}

interface Errors {
  module: string;
  moduleFunctionalities: string[];
  submodules: Submodule[];
}

const AccessEditForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<ThunkDispatch<any, any, AnyAction>>();
  const history = useRouter();
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();
  const [errors, setErrors] = useState<Errors>({
    module: "",
    moduleFunctionalities: [],
    submodules: [{ name: "", functionalities: [""] }],
  });

  const { modules, moduleFunctionalities, submodules, error } = useSelector(
    (state: RootState) => state.modules
  );
  console.log("modules", modules);

  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      dispatch(fetchModuleById(id));
    }
  }, [id, dispatch]);

  const handleAddModuleFunctionality = () => {
    dispatch(setModuleFunctionalities([...moduleFunctionalities, ""]));
  };

  const handleChangeModuleFunctionality = (index: number, value: string) => {
    const updatedFunctionalities = [...moduleFunctionalities];
    updatedFunctionalities[index] = value;
    dispatch(setModuleFunctionalities(updatedFunctionalities));

    const updatedErrors = [...errors.moduleFunctionalities];
    updatedErrors[index] = validateFunctionality(value);
    setErrors((prev) => ({ ...prev, moduleFunctionalities: updatedErrors }));
  };

  const handleRemoveModuleFunctionality = (index: number) => {
    if (index === 0 || moduleFunctionalities.length === 1) return;
    const updatedFunctionalities = moduleFunctionalities.filter(
      (_, idx) => idx !== index
    );
    dispatch(setModuleFunctionalities(updatedFunctionalities));
  };

  const handleAddSubmodule = () => {
    dispatch(
      setSubmodules([...submodules, { name: "", functionalities: [""] }])
    );
  };

  const handleChangeSubmodule = (index: number, value: string) => {
    const updatedSubmodules = submodules.map((submodule, idx) =>
      idx === index ? { ...submodule, name: value } : submodule
    );
    dispatch(setSubmodules(updatedSubmodules));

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
    const updatedSubmodules = submodules.map((submodule, idx) =>
      idx === submoduleIndex
        ? {
          ...submodule,
          functionalities: submodule.functionalities.map((func, fidx) =>
            fidx === functionalityIndex ? value : func
          ),
        }
        : submodule
    );
    dispatch(setSubmodules(updatedSubmodules));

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

  const handleAddFunctionality = (submoduleIndex: number) => {
    const updatedSubmodules = submodules.map((submodule, idx) =>
      idx === submoduleIndex
        ? { ...submodule, functionalities: [...submodule.functionalities, ""] }
        : submodule
    );
    dispatch(setSubmodules(updatedSubmodules));
  };

  const handleRemoveFunctionality = (
    submoduleIndex: number,
    functionalityIndex: number
  ) => {
    const updatedSubmodules = submodules.map((submodule, idx) =>
      idx === submoduleIndex
        ? {
          ...submodule,
          functionalities: submodule.functionalities.filter(
            (_, fidx) => fidx !== functionalityIndex
          ),
        }
        : submodule
    );
    dispatch(setSubmodules(updatedSubmodules));
  };

  const handleRemoveSubmodule = (index: number) => {
    if (index === 0 || submodules.length === 1) return;
    const updatedSubmodules = submodules.filter((_, idx) => idx !== index);
    dispatch(setSubmodules(updatedSubmodules));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Collect all errors
    const allErrors = [
      errors.module,
      ...errors.moduleFunctionalities,
      ...errors.submodules.flatMap((submodule) => [
        submodule?.name,
        // ...submodule?.functionalities
        ...(submodule?.functionalities || []),
      ]),
    ].filter(Boolean);

    if (allErrors.length > 0) {
      // Show errors in toast
      toast({
        title: "Validation Error",
        description: allErrors.join(". "),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    // Check if all module names are valid
    const hasInvalidModules = modules.some((module) => !module.name.trim());

    if (hasInvalidModules) {
      toast({
        title: "Error",
        description: "All module names are required.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    const data = {
      module: modules,
      module_functionality: moduleFunctionalities.filter(
        (func) => func.trim() !== ""
      ),
      access: submodules.map((submodule) => ({
        submodule: submodule.name,
        submodules_functionality: submodule.functionalities.filter(
          (func) => func.trim() !== ""
        ),
      })),
    };

    try {
      const result = await dispatch(updateModule({ id: String(id), data }));

      if (updateModule.fulfilled.match(result)) {
        const { message } = result.payload;
        toast({
          title: "Success",
          description: message[0].value,
          variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
      } else {
        toast({
          title: "Error",
          description: "Internal server error. Please try again later.",
          variant: "destructive",
        } as any);
      }
    } catch (err) {
      console.error("Failed to update module:", err);
      toast({
        title: "Error",
        description: "An error occurred while updating the module.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangeModuleName = (value: string) => {
    if (modules.length > 0) {
      const updatedModules = [...modules];
      updatedModules[0] = { ...updatedModules[0], name: value };
      dispatch(setModules(updatedModules));
    } else {
      dispatch(setModules([{
        name: value,
        message: [],
        _id: "",
        module: "",
        access: [],
        module_functionality: []
      }]));
    }
    setErrors((prev) => ({ ...prev, module: validateModuleName(value) }));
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
    <>
      <div className="flex-grow flex justify-center mb-9">
        <h2
          className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
          style={{
            color: styles.headerColor,
            borderBottom: `3px solid ${styles.headerUnderline}`,
            letterSpacing: "0.1em", // Increased letter spacing for a modern look
            textTransform: "uppercase", // Make the text uppercase for emphasis
          }}
        >
          Access Module Edit Form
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
        className=" shadow-xl w-full w-full"
        style={{
          boxShadow: styles.cardShadow,
          backgroundColor: styles.cardBg,
          color: styles.textColor,
        }}
      >
        <CardHeader>
          <div className="flex-grow flex justify-center mb-4"></div>
          <div
            className="p-6 rounded-md shadow-md"
            style={{
              borderColor: styles.inputBorderColor,
              color: styles.textColor,
              backgroundColor: styles.inputBg,
            }}
          >
            <h2 className="text-lg mb-2 font-bold">
              What is Access Module Edit Form ?
            </h2>
            <div className="text-sm text-justify">
              <i>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua.
                <ul className="list-disc ml-4 mt-2">
                  <li>
                    Sed ut perspiciatis unde omnis iste natus error sit
                    voluptatem accusantium doloremque laudantium, totam rem
                    aperiam, eaque ipsa quae ab illo inventore veritatis et
                    quasi architecto beatae vitae dicta sunt explicabo.
                  </li>

                  <li>
                    Ut enim ad minima veniam, quis nostrum exercitationem ullam
                    corporis suscipit laboriosam, nisi ut aliquid ex ea commodi
                    consequatur.
                  </li>
                </ul>
              </i>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* <h2 className="text-2xl mb-4">Edit </h2> */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Module:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                </div>
              </div>{" "}
              <Input
                placeholder="Module Name"
                value={modules.length > 0 ? modules[0].name : ""}
                onChange={(e) => handleChangeModuleName(e.target.value)}
                required
              />
              {errors.module && (
                <div className="text-red-500 mt-1">{errors.module}</div>
              )}
            </div>
            <div className="mb-4">
              <div className="text-sm mb-2">Module Functionalities</div>
              {moduleFunctionalities?.map((functionality, index) => (
                <div key={index} className="mb-2">
                  <div className="flex items-center">
                    <Input
                      placeholder="Module Functionality"
                      value={functionality}
                      onChange={(e) =>
                        handleChangeModuleFunctionality(index, e.target.value)
                      }
                      className="flex-grow"
                    />
                    <div className="flex ml-2">
                      {index === 0 ? (
                        moduleFunctionalities.length > 1 ? null : (
                          <CirclePlus
                            className="text-green-500 cursor-pointer"
                            onClick={handleAddModuleFunctionality}
                          />
                        )
                      ) : (
                        <>
                          <CirclePlus
                            className="text-green-500 cursor-pointer mr-2"
                            onClick={handleAddModuleFunctionality}
                          />
                          <MinusCircle
                            className="text-red-500 cursor-pointer"
                            onClick={() =>
                              handleRemoveModuleFunctionality(index)
                            }
                          />
                        </>
                      )}
                    </div>
                  </div>
                  {errors.moduleFunctionalities[index] && (
                    <div className="text-red-500 mt-1">
                      {errors.moduleFunctionalities[index]}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {submodules?.map((submodule, submoduleIndex) => (
              <div key={submoduleIndex} className="mb-4">
                <div className="mb-4">
                  <div className="flex items-center mb-1">
                    <div className="flex items-center">
                      <label className="block">Submodule:</label>
                      <div className="text-red-500 ml-2">
                        <RequiredTooltip content="Required" />
                      </div>
                    </div>
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>{" "}
                  <div className="flex items-center">
                    <Input
                      placeholder="Submodule"
                      value={submodule.name}
                      onChange={(e) =>
                        handleChangeSubmodule(submoduleIndex, e.target.value)
                      }
                      className="flex-grow"
                    />
                    <div className="flex ml-2">
                      {submoduleIndex === 0 ? (
                        submodules.length > 1 ? null : (
                          <CirclePlus
                            className="text-green-500 cursor-pointer"
                            onClick={handleAddSubmodule}
                          />
                        )
                      ) : (
                        <>
                          <CirclePlus
                            className="text-green-500 cursor-pointer mr-2"
                            onClick={handleAddSubmodule}
                          />
                          <MinusCircle
                            className="text-red-500 cursor-pointer"
                            onClick={() =>
                              handleRemoveSubmodule(submoduleIndex)
                            }
                          />
                        </>
                      )}
                    </div>
                  </div>
                  {errors.submodules[submoduleIndex]?.name && (
                    <div className="text-red-500 mt-1">
                      {errors.submodules[submoduleIndex].name}
                    </div>
                  )}
                </div>
                <div className="text-sm mb-2">Submodule Functionality</div>
                {submodule.functionalities?.map(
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
                          className="flex-grow"
                        />
                        <div className="flex ml-2">
                          {functionalityIndex === 0 ? (
                            submodule.functionalities.length > 1 ? null : (
                              <CirclePlus
                                className="text-green-500 cursor-pointer"
                                onClick={() =>
                                  handleAddFunctionality(submoduleIndex)
                                }
                              />
                            )
                          ) : (
                            <>
                              <CirclePlus
                                className="text-green-500 cursor-pointer mr-2"
                                onClick={() =>
                                  handleAddFunctionality(submoduleIndex)
                                }
                              />
                              <MinusCircle
                                className="text-red-500 cursor-pointer"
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

            <div className="flex justify-end mt-4">

              <SubmitButton loading={loading} handleSubmit={handleSubmit} />
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
};

export default AccessEditForm;
